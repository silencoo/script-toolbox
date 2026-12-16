"""Exercise deployment in a temporary directory with no system services."""
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import unittest

SOURCE = Path(__file__).resolve().parents[2] / "specialized/dujiaoka-epusdt"


class ShopInstallTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.shop = self.root / "shop"
        self.shop.mkdir()
        for folder in ("nginx", "scripts", "sql"):
            shutil.copytree(SOURCE / folder, self.shop / folder)
        shutil.copy(SOURCE / "install.sh", self.shop)
        self.stub("sudo", 'if [ "$1" = tee ]; then cat >/dev/null; fi')
        self.stub("docker", '''echo "$*" >> "$TRACE"
if [ "$*" = "compose up --help" ]; then echo --wait; fi''')
        self.stub("envsubst", "cat")
        if not shutil.which("php"):
            self.stub("php", "printf '%s\\n' test-password '$2y$10$" + "a" * 53 + "'")
        self.token = "123456:fixture-token"

    def stub(self, name, body):
        path = self.root / name
        path.write_text("#!/bin/bash\nset -eu\n" + body + "\n")
        path.chmod(0o700)

    def invoke(self, *args, **overrides):
        env = dict(os.environ, PATH=str(self.root) + os.pathsep + os.environ["PATH"],
                   TRACE=str(self.root / "docker.log"), NGINX_SITE_NAME="toolbox-test-shop")
        env.update(overrides)
        return subprocess.run(["bash", "install.sh", *args], cwd=self.shop, env=env,
                              input=self.token + "\n", text=True, stdout=subprocess.PIPE,
                              stderr=subprocess.STDOUT, timeout=20)

    def test_private_install_and_retry(self):
        result = self.invoke("shop.example.org", "123")
        self.assertEqual(result.returncode, 0, result.stdout)
        self.assertNotIn(self.token, result.stdout)
        for name in (".env", "credentials.txt"):
            file = self.shop / name
            self.assertEqual(file.stat().st_mode & 0o777, 0o600)
        credentials = (self.shop / "credentials.txt").read_text()
        for key in ("Admin password", "Shop DB password", "EPUSDT DB password", "API auth token"):
            value = re.search(key + r":\s*(\S+)", credentials)[1]
            self.assertNotIn(value, result.stdout)
        for folder in ("runtime", "config"):
            self.assertEqual((self.shop / folder).stat().st_mode & 0o077, 0)
        self.assertIn(self.token, (self.shop / "config/epusdt.env").read_text())
        for sql in (self.shop / "runtime/sql").glob("*.sql"):
            self.assertNotRegex(sql.read_text(), r"__[A-Z_]+__")
        (self.shop / ".installed").unlink()
        self.assertNotEqual(self.invoke("shop.example.org", "123").returncode, 0)
        self.assertEqual((self.shop / "credentials.txt").read_text(), credentials)

    def test_token_file_and_invalid_input(self):
        token = self.root / "bot"
        token.write_text(self.token + "\nInjected=yes")
        args = ("example.org", "123", "--token-file", str(token))
        self.assertNotEqual(self.invoke(*args).returncode, 0)
        self.assertNotEqual(self.invoke("x;bad.example.org", "123").returncode, 0)
        self.assertNotEqual(self.invoke("example.org", "123", SHOP_PORT="70000").returncode, 0)
        self.assertFalse((self.root / "docker.log").exists())
        token.write_text(self.token)
        self.assertEqual(self.invoke(*args).returncode, 0)

    def test_images_are_pinned(self):
        images = re.findall(r"^\s*image: (\S+)", (SOURCE / "docker-compose.yml").read_text(), re.M)
        self.assertEqual(len(images), 4)
        for image in images:
            self.assertRegex(image, r"@sha256:[0-9a-f]{64}$")
