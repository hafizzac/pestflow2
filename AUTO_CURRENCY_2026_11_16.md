# Automatic visitor-country currency — 16 November 2026

Live at https://pestflow.my/pricing/.
New visitors are detected through the first-party Cloudflare trace country code before the first pricing request. MY -> MYR; SG -> SGD; other/unknown -> USD. No GPS permission, third-party IP service or exchange-rate conversion is used. Only the country code is parsed; this code does not persist the raw trace or IP address.

Explicit query or saved market/currency wins. Language selection is independent and does not freeze the detected currency. Auto mode clears the previous explicit market/currency preference and re-detects location. An explicit choice made while detection is pending is retained. Detection has an 1800 ms timeout with USD fallback; buy links and stale prices stay blocked while current pricing loads.

Validation: 27 source tests passed; browser cases passed for MY, SG, DE, detection failure, saved override, query override, return-to-auto and selection during pending detection. Live browser returned Auto mode, detected DE and made only a USD price request, with no page errors. MY/SG country scenarios were simulated in isolated browser contexts; no live registration or payment was submitted.

Rollback: /var/www/pestflow2-releases/auto-currency-before-20261116
