# WhatsApp Number Finder · WhatsApp接码号码查询

Check WhatsApp SMS number projects by country, listed number type, reference price, stock, and validity. The search is provided by 998SMS and is free to use without an account.

免登录查询美国、英国和香港的 WhatsApp 接码项目。按实卡或虚拟号码筛选，核对参考单价、普通库存和有效期。

[Open the finder](https://998sms.top/guides/whatsapp-number-finder.html?utm_source=github&utm_medium=referral&utm_campaign=sms_external) · [WhatsApp接码查询](https://998sms.top/guides/whatsapp-number-finder.html?lang=zh&utm_source=github&utm_medium=referral&utm_campaign=sms_external)

## What the results show

- Public projects in the United States, United Kingdom, and Hong Kong.
- Physical SIM, eSIM, or virtual number when the project explicitly says so. Unlabeled projects show as unconfirmed.
- Reference unit price in USDT, available standard stock, and the listed validity range. The current quote and available terms are shown before purchase. Verification eligibility depends on WhatsApp’s rules.

This is an independent 998SMS project. WhatsApp is a trademark of its respective owner.

## Query JSON locally

Run with Node.js 20.3+ and an internet connection. The CLI uses the same public 998SMS lookup as the online finder.

```sh
node lookup.mjs --country US --type physical-sim
node lookup.mjs --country UK --type all
node lookup.mjs --help
```

The output contains the matching projects and their reference price, stock, and validity. A `null` stock value means that stock information is unavailable. A known stock of zero is reported as `0`.

## 中文说明

选择地区和号码类型，即可查看 WhatsApp 项目的 USDT 参考价、普通号码库存和标示有效期。号码类型来自项目明示标签。报价和可选有效期请以购买页为准。命令行版输出 JSON，方便核对和整理查询结果。
