import importlib.util
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

MODULE = Path(__file__).resolve().parents[1] / 'validate.py'
spec = importlib.util.spec_from_file_location('validation', MODULE)
validation = importlib.util.module_from_spec(spec)
spec.loader.exec_module(validation)


class DiscoveryTests(unittest.TestCase):
    def test_node_and_shell_discovery_ignores_dependencies_and_build_output(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            expected = ['deep/new.test.mjs', 'other.test.cjs', 'test.mjs']
            for name in expected + ['node_modules/vendor/bad.test.mjs', 'dist/bad.test.mjs', 'tests/new-test.sh']:
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.touch()
            with patch.object(validation, 'run') as run:
                validation.node_tests(temp)
                self.assertEqual(set(run.call_args.args[2:]), {root / name for name in expected})
                validation.shell_tests(temp)
                self.assertEqual(run.call_args.args, ('bash', root / 'tests/new-test.sh'))

    def test_missing_component_fails_instead_of_silently_skipping(self):
        with tempfile.TemporaryDirectory() as temp:
            with self.assertRaises(FileNotFoundError):
                validation.files(str(Path(temp) / 'missing'), ('*.test.mjs',))

    def test_missing_server_tests_are_discovered(self):
        scripts = {p.name for p in validation.files('server-toolkit/tests', ('test_*.py', '*-test.sh', 'test_*.sh'))}
        self.assertTrue({'test_fail2ban.py', 'test_capture_privacy.py', 'test_login_notify.py',
                         'test_bug_regressions.py', 'cloudflare-ddns-test.sh', 'vnstat-traffic-firewall-test.sh'} <= scripts)

    def test_relocated_components_use_existing_directories(self):
        for component in ('proxy-rules', 'sub-store', 'mihomo-console',
                          'sing-box', 'cloudflare-vless', 'toolbox-store', 'misc'):
            with self.subTest(component=component), patch.object(validation, 'run') as run:
                validation.validate(component)
                for call in run.call_args_list:
                    cwd = call.kwargs.get('cwd', validation.ROOT)
                    self.assertTrue(Path(cwd).is_dir(), cwd)
                    args = call.args
                    if '-s' in args:
                        self.assertTrue((validation.ROOT / args[args.index('-s') + 1]).is_dir())

    def test_agent_installs_runtime_test_dependencies_on_unix(self):
        with patch.object(validation.sys, "platform", "linux"), patch.object(validation, "run") as run:
            validation.validate("agent", install=True)
        run.assert_any_call("npm", "ci", cwd=validation.ROOT / "agent/toolbox-store")

    def test_windows_agent_uses_resolved_git_bash_and_rejects_wsl(self):
        bash = 'C:/Program Files/Git/bin/bash.exe'
        with patch.object(validation.sys, 'platform', 'win32'), patch.object(validation, 'run') as run, \
                patch.object(validation.shutil, 'which', return_value=bash) as which:
            validation.validate('agent')
            which.assert_called_once_with('bash.exe')
            run.assert_any_call(bash, 'agent/tests/windows-git-bash-smoke.sh')
            which.return_value = 'C:/Windows/System32/bash.exe'
            with self.assertRaisesRegex(RuntimeError, 'Git Bash'):
                validation.validate('agent')

    def test_browser_projects_are_validated_in_their_new_categories(self):
        with patch.object(validation, 'syntax'), patch.object(validation, 'npm'), \
                patch.object(validation, 'node_tests') as tests:
            validation.validate('userscripts')
            paths = [call.args[0] for call in tests.call_args_list]
            self.assertIn('userscripts/jpopsuki-rss-autobrr', paths)
            self.assertNotIn('extensions/turnstile-autoclick', paths)
            tests.reset_mock()
            validation.validate('extensions')
            tests.assert_any_call('extensions/turnstile-autoclick')

    def test_workflows_are_pinned_and_scoped(self):
        import re
        root = MODULE.parents[1]
        for workflow in (root / '.github/workflows').glob('*.yml'):
            text = workflow.read_text()
            for action in re.findall(r'uses:\s+([^\s#]+)', text):
                self.assertTrue(action.startswith('./') or re.search(r'@[a-f0-9]{40}$', action), action)
            if workflow.name.startswith('validate'):
                self.assertIn('paths:', text, workflow.name)
                self.assertIn('scripts/validate.py', text, workflow.name)


if __name__ == '__main__':
    unittest.main()
