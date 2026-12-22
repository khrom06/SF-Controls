# Security policy

It is a dashboard file: no server, no account, no request to an outside server. Every name, state and attribute coming from Home Assistant is escaped before it is written into the page, and the tests feed it hostile values. It calls services only when you use a control, on the entity you chose.

## Reporting a vulnerability
Please **do not open a public issue** for a security problem. Use GitHub's private reporting: **Security → Report a vulnerability** on this repository. Say which version you use, the configuration or entity state that triggers it, and what you observed. SF Controls is maintained by one person: expect an answer as soon as possible, not a guaranteed delay. Fixes are made on the latest version only.

## Out of scope
Anyone who can edit your dashboards or automations can already call any service: this is how Home Assistant works, not a vulnerability of SF Controls.
