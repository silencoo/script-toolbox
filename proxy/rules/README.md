# Proxy routing rules

This directory keeps Gemini separate from OpenAI, Claude, Perplexity,
Microsoft Copilot, and xAI Grok. A private profile can assign different exits
to those policies without sending unrelated Google or Drive traffic through an
expensive residential node.

## Design

- `sources/*.rules` are the canonical, client-neutral rules.
- `rules/quantumultx/*.list` contains generated Quantumult X outputs.
- `templates/quantumult-x.conf` is a reusable profile with one subscription URL
  placeholder and dynamic node discovery.
- Quantumult X and `convert-v2.js` policy icons come from the repository owner's
  `z-icon` collection. They use 108 px Homarr/SelfHst assets where available,
  plus exact flags and proxy-client icons from the general catalog.
- Mihomo/Clash profile generation remains in `../sub-store/convert-v2.js` instead
  of duplicating a second client implementation here.
- The Quantumult X template encrypts local/direct DNS with AliDNS over HTTPS.
  Chinese domains use `ChinaMaxNoIP` after the specific service resources;
  the generated `HostnameFallback.list` is the last enabled remote resource
  so unmatched hostnames can use `Final` before local IP-based DNS evaluation.
- GOODBYEADS domain and allow outputs are merged with Cats-Team AdRules' native
  Quantumult X output by `scripts/update-ads.mjs`. The result is normalized,
  deduplicated, and filtered so GOODBYEADS allow rules take precedence over
  both block sources.
- Blackmatrix7's PrivateTracker rules are consumed by `scripts/update-pt.mjs`;
  broad keyword rules and fixed IP addresses are excluded from the generated
  Quantumult X `PT.list`.
- ByteDance and TikTok use local generated lists. Domestic ByteDance domains
  are matched first through the direct-first `WeChat` policy; TikTok follows
  with the international rules curated by Blackmatrix7. The shared
  `snssdk.com` suffix stays in ByteDance only so mainland Douyin traffic is not
  sent through the TikTok proxy policy.
- Civitai and Hugging Face use the independent proxy-first `AI Models` policy.
  Its local source covers Civitai's current and legacy first-party frontends,
  its image and model-download subdomains, and Hugging Face Hub/LFS/Xet/CDN
  endpoints. It is matched before generic CDN rules so large model downloads
  can use a cheaper high-bandwidth route.
- GitHub and Docker use small local generated lists and independent proxy-first
  policies. Their client-neutral sources are also consumed directly by
  `convert-v2.js`, avoiding duplicated Clash rule definitions.
- APNs uses an independent proxy-first policy and a generated `APNs.list`,
  placed before the broad Apple resource. Its
  source contains push-specific domains and Apple's documented APNs IPv4/IPv6
  ranges (https://support.apple.com/en-us/102266). Other Apple services retain
  the direct-first `Apple` policy; the APNs list does not include all of
  `17.0.0.0/8` or `akadns.net`.
- Exact hosts are preferred for shared Google infrastructure.
- Broad shared suffixes such as `google.com`, `googleapis.com`,
  `googleusercontent.com`, `gstatic.com`, `amazonaws.com`, and `cloudflare.com`
  are deliberately excluded.
- Google's exact Gemini App firewall hosts are routed through `Gemini`. Several
  are shared with YouTube, Maps, Google images, analytics, or ads; Quantumult X
  domain rules cannot distinguish a Gemini-initiated request from the same host
  opened elsewhere.
- YouTube uses a dedicated proxy-first policy so high-bandwidth video traffic
  can use a cheaper node instead of the general `Global Media` selection. The
  Gemini resource stays first, so its shared exact hosts keep the Gemini exit;
  remaining YouTube hosts, including video CDNs, use the YouTube policy.
- Speedtest and Ookla endpoints use a dedicated proxy-first policy instead of
  the old explicit `direct` override, so measurements can target the selected
  proxy route.
- Shared static hosts `t3.gstatic.com`, `www.gstatic.com`, and
  `ssl.gstatic.com` use the cheaper `Gemini` policy, not the more expensive
  general `AI` policy and not `reject`.

Run:

```sh
npm ci
npm run build
npm run update:external
npm run check
```

## Quantumult X integration

The easiest route from a clone is:

```sh
cp proxy/rules/templates/quantumult-x.conf \
  proxy/rules/templates/quantumult-x.local.conf
```

Replace `REPLACE_WITH_YOUR_SUBSCRIPTION_URL` in the `.local.conf` copy, then
import it into Quantumult X. The local filename is ignored by Git because
subscription URLs commonly contain account credentials. When downloading the
template without cloning, make the same replacement in a private copy.

For an existing profile, add the individual resources directly:

```ini
https://raw.githubusercontent.com/silencoo/script-toolbox/main/proxy/rules/rules/quantumultx/gemini.list, tag=Gemini, update-interval=172800, opt-parser=false, enabled=true
https://raw.githubusercontent.com/silencoo/script-toolbox/main/proxy/rules/rules/quantumultx/OpenAI.list, tag=OpenAI, update-interval=172800, opt-parser=false, enabled=true
https://raw.githubusercontent.com/silencoo/script-toolbox/main/proxy/rules/rules/quantumultx/Claude.list, tag=Claude, update-interval=172800, opt-parser=false, enabled=true
https://raw.githubusercontent.com/silencoo/script-toolbox/main/proxy/rules/rules/quantumultx/OtherAI.list, tag=Other AI, update-interval=172800, opt-parser=false, enabled=true
https://raw.githubusercontent.com/silencoo/script-toolbox/main/proxy/rules/rules/quantumultx/PT.list, tag=Private Trackers, update-interval=172800, opt-parser=false, enabled=true
https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/QuantumultX/YouTube/YouTube.list, tag=YouTube, force-policy=YouTube, update-interval=172800, opt-parser=false, enabled=true
https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/QuantumultX/Speedtest/Speedtest.list, tag=Speedtest, force-policy=Speedtest, update-interval=172800, opt-parser=false, enabled=true
https://raw.githubusercontent.com/silencoo/script-toolbox/main/proxy/rules/rules/quantumultx/AIModels.list, tag=AI Models, update-interval=172800, opt-parser=false, enabled=true
https://raw.githubusercontent.com/silencoo/script-toolbox/main/proxy/rules/rules/quantumultx/ByteDance.list, tag=ByteDance, update-interval=172800, opt-parser=false, enabled=true
https://raw.githubusercontent.com/silencoo/script-toolbox/main/proxy/rules/rules/quantumultx/TikTok.list, tag=TikTok, update-interval=172800, opt-parser=false, enabled=true
https://raw.githubusercontent.com/silencoo/script-toolbox/main/proxy/rules/rules/quantumultx/GitHub.list, tag=GitHub, update-interval=172800, opt-parser=false, enabled=true
https://raw.githubusercontent.com/silencoo/script-toolbox/main/proxy/rules/rules/quantumultx/Docker.list, tag=Docker, update-interval=172800, opt-parser=false, enabled=true
```

Keep Docker above Ads, and the Gemini resource above Ads and YouTube. This preserves a consistent
Gemini exit for shared exact Google hosts while routing the bulk YouTube video
traffic independently.

Do not enable the old all-in-one AI resource at the same time. Its broad Google
suffixes would overlap these isolated policies.

The public template keeps `Gemini` limited to the built-in `proxy` and
`direct` choices. A single `Residential` child policy reads only the `Primary
Subscription` resource and includes nodes whose tags start with the literal
`[pro]` prefix. `AI` references that child policy instead of listing those
nodes again. The previous residential, home, ISP, original-route, and Chinese
home-broadband keyword matcher remains commented out directly below the active
policy as an optional fallback. The policy also includes the built-in `proxy`
choice as a normal-proxy fallback and never uses `server-tag-regex=^.*`.

Every other routing policy combines negative and positive placeholders:

```ini
server-tag-regex=(?i)^(?!.*(?:EXCLUDE_KEYWORD1|EXCLUDE_KEYWORD2)).*(?:INCLUDE_KEYWORD1|INCLUDE_KEYWORD2)
```

Replace the `EXCLUDE_` alternatives with unwanted node keywords and the
`INCLUDE_` alternatives with wanted ones. A node is added only when it contains
an include keyword and contains no exclude keyword. Leaving the placeholders
unchanged normally adds nothing. `Ad Blocking` intentionally has no server
regex because selecting a proxy node there would disable blocking.

Quantumult X policy regexes filter candidates but do not semantically
deduplicate identical endpoints across subscription resources. If a dedicated
residential subscription should take priority, change the `Residential`
policy's `resource-tag-regex` to that resource tag. Duplicates already present
inside one converted subscription must be removed by Sub-Store before import.

For the generated Quantumult X ad rules, omit `force-policy` because the file
contains both `direct` exceptions to broader blocks and switchable `Ad Blocking` rules:

```ini
https://raw.githubusercontent.com/silencoo/script-toolbox/main/proxy/rules/rules/quantumultx/Ads.list, tag=Ad Blocking, update-interval=172800, opt-parser=false, enabled=true
```

An upstream allow entry means “do not block”, not “bypass the proxy”. The
generator removes matching block suffixes and their children. It emits a
`direct` exception only if a broader block still covers the allowed domain.
Otherwise the hostname follows normal service routing (for example,
`developers.google.com` falls through to `Final` in the template).

**Existing profiles:** refresh the Ad Blocking resource and disable the old
`Rule Fixes` (`Unbreak.list`) resource if it forces `direct`. Refreshing Ads
does not update a copied profile. The template no longer forces unrelated
exceptions such as Google downloads and push messaging to bypass the proxy.
For a confirmed false positive, use a narrow local rule with the intended
service policy rather than changing the route of an entire exception list.

The repository checks both block sources every 12 hours, while the suggested
device-side interval is 48 hours to avoid repeatedly downloading the merged
list.
Use this resource instead of another full ad-domain subscription, not alongside
one, to avoid duplicate rules and unnecessary memory use.

The scheduled workflow runs every 12 hours and commits only changed generated
outputs. It deliberately avoids GOODBYEADS' force-push and workflow-history
deletion behavior.

## Ad-list size and safety

`npm run compact:ads` compacts the checked-in list offline. Both this command and
the updater remove child suffix rules already covered by a parent, without
changing block coverage or the priority of allow rules. The October 18 cleanup
removed 9,931 redundant block entries and three invalid public-suffix entries,
reducing the file from 9,819,691 to 9,348,838 bytes (4.8%). It keeps the existing
`main/proxy/rules/rules/quantumultx/Ads.list` subscription URL.

The pinned `tldts` public-suffix data covers ICANN and private suffixes such as
`co.uk` and `github.io`. Validation rejects blocking a public suffix or the GitHub
hosts used to retrieve subscriptions. Three known invalid legacy upstream
entries (`dfirma.pl`, `dkonto.pl`, `in-addr.arpa`) are discarded during import;
new unsafe suffixes fail the update. Updates also stop when either additions or
removals exceed 10% of the previous compacted block/required-exception set (minimum 10 rules).
This catches replacements even when the total stays constant. A failed update
requires review of the upstream diff before manually accepting a new baseline;
there is no unattended bypass flag.

The checker detects curated service hosts/suffixes shadowed by Ads in the
provided template. Docker and Gemini precede Ads so their deliberate exceptions
retain their service policy. Existing private profiles must move Docker above
Ads themselves; refreshing a subscription cannot reorder resources. The check
does not fetch or compare third-party routing resources.

Compaction reduces the current payload, but it cannot remove old Git objects.
For substantially less repository growth, publish generated Ads/PT outputs on a
separate `generated-rules` branch with one snapshot commit (or release assets),
then migrate subscriptions and the Raw URL changes table before retiring the
old URLs. That change has not been activated here: immediately removing Ads
from `main` would break existing subscribers. Replacing snapshots on a separate
branch prevents future rule history in `main`; reducing existing clone history
requires a separately coordinated history rewrite. For a small checkout today,
use `git clone --depth 1`.

## DNS and China routing

The template balances mainland-site access with remote resolution for proxy
traffic. It uses [AliDNS DoH](https://alidns.com/) for local/direct lookups,
[ChinaMaxNoIP](https://github.com/blackmatrix7/ios_rule_script/blob/master/rule/QuantumultX/ChinaMaxNoIP/README.md)
for Chinese service domains (including `.com`), and a final hostname rule for
unmatched domains.

```ini
[dns]
no-ipv6
no-system
doh-server=https://223.5.5.5/dns-query
address=/raw.githubusercontent.com/185.199.110.133
```

`no-system` alone does not encrypt DNS or put local resolution through the
proxy. Do not retain the previous plain `server=223.5.5.5`,
`server=114.114.114.114`, or `server=119.29.29.29` entries. The global DoH
endpoint uses an IP address so resolving that endpoint does not require a
separate DNS bootstrap query. DoH protects transport to the resolver; the
resolver still sees the names it is asked to resolve.

### Resource ordering

Keep local hostname overrides and the existing service resources. Load the
broad Chinese-domain resource after specific service resources, then load the
hostname fallback **last** among enabled `[filter_remote]` entries:

```ini
https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/QuantumultX/ChinaMaxNoIP/ChinaMaxNoIP.list, tag=China Sites, force-policy=China Sites, update-interval=172800, opt-parser=false, enabled=true
https://raw.githubusercontent.com/silencoo/script-toolbox/main/proxy/rules/rules/quantumultx/HostnameFallback.list, tag=Hostname Fallback, update-interval=172800, opt-parser=false, enabled=true
```

Select `direct` in `China Sites` and a proxy node/policy in `Final`. The fallback
contains `HOST-KEYWORD,.,Final`; its source is `sources/hostname-fallback.rules`.
The [official QuanX sample](https://github.com/crossutility/Quantumult-X/blob/master/sample.conf)
documents this hostname-match approach to skipping DNS for unmatched hosts.
Keep the catch-all in its final remote resource: adding it to `[filter_local]`
can shadow the remote AI, ad and China rules, as reported in
[QuanX issue #251](https://github.com/crossutility/Quantumult-X/issues/251).
No `inserted-resource` priority changes are needed by this template.

The IP/GeoIP rules remain available for traffic without a hostname match,
including literal IP connections. Hostnames selected by the fallback no longer
need local resolution solely to try those IP rules. This means a Chinese site
missing from the domain list uses `Final`; add an exact host/suffix override to
`China Sites` when appropriate. Single-label hosts and domains explicitly in
`dns_exclusion_list` need separate inspection. Keep that exclusion list limited
to required carrier/banking compatibility exceptions.

### Apply and verify

Update an existing private profile selectively: replace its DNS defaults,
replace the broad `ASN.China.list` entry with the domain resource near the end,
and append `HostnameFallback.list` last. Keep subscription credentials, policy
selections, personal overrides and task entries. Moving resources is part of
migration; merely refreshing downloaded rules does not change their order.
The generated fallback file must be published at its `main`-branch URL before
applying that URL to a live profile. Editing this clone alone does not publish
it or modify a running QuanX configuration.

After saving the profile, refresh both resources, confirm they load without
errors, and reconnect QuanX. Check representative Chinese `.cn` and `.com`
services (for example Baidu, Taobao and WeChat), then AI/media services and an
unlisted overseas hostname. Confirm their selected policies in QuanX Activity.
Run an extended DNS test through the proxy and compare its web exit with the
resolver providers. A proxy node can itself use Chinese DNS; the test reports
resolver egress, not which device sent the first query or whether it was DoH.

Chinese resolvers are expected for intentionally direct Chinese traffic.
Overseas hostname traffic should not need local mainland resolution for rule
classification. The template is not a guarantee that every app/query stays
inside the VPN: carrier exclusions, browser/app DNS, resolver failures and the
selected proxy server's DNS still require live verification. Do not replace
the local default blindly with Cloudflare DoH when that endpoint is reachable
only through your proxy.

`npm run check` validates encrypted defaults, resource ordering and generated
fallback content offline. It does not emulate QuanX's tunnel/DNS engine or
certify a live leak test.

## Upstream research

Initial coverage was compared against:

- `blackmatrix7/ios_rule_script` Gemini, OpenAI, Claude, Google, and GoogleDrive
  rules (GPL-2.0).
- `blackmatrix7/ios_rule_script` TikTok, GitHub, and Docker rules (GPL-2.0).
- Google Workspace Help's "Gemini App firewall settings" exact-host list
  (CC BY 4.0).
- Civitai's live `.com`, `.red`, `.green`, and `.tech` services, including the
  model-download redirect to `b2.civitai.com`.
- Hugging Face Hub's official download documentation, which recommends the
  `huggingface.co` and `hf.co` suffixes for Hub, LFS, Xet, and CDN traffic.
- `ddgksf2013/Filter` and the separately hosted `Ai.yaml` resource.
- `8680/GOODBYEADS` domain and allowlist outputs (MIT repository; constituent
  upstream lists retain their own licenses).
- `Cats-Team/AdRules` Quantumult X output. Its generated `main`-branch artifacts
  retain the licenses of their constituent upstream lists; see Cats-Team's
  `Source.md` and this repository's `NOTICE.md`.
- `fmz200/wool_scripts` ByteDance rules (GPL-3.0), normalized and separated
  from the local TikTok list; the long client metadata banner and policy fields
  are not copied into the generated runtime list.
- Domains observed in Quantumult X while reproducing the Gemini IP mismatch.

Review upstream licensing and retain attribution before publishing derived rule
content.

Except for the ByteDance source and generated list, original code and curated
rule material in this directory use GPL-2.0 to remain compatible with the
Blackmatrix7 source used during initial curation. See `LICENSE.GPL-2.0`.
`sources/bytedance.rules` and generated `ByteDance.list` are GPL-3.0-only; see
`LICENSE.GPL-3.0`. Generated `Ads.list` data retains applicable terms from its
GOODBYEADS and Cats-Team constituent sources. The repository-level MIT license
continues to cover unrelated original tools.
