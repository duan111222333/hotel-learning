# 住一晚 · 全栈图解课堂

从松风小院的一笔房费开始，看懂数据怎样从浏览器传到后端、数据库和 Redis，再回到页面。

**[打开互动课堂](https://duan111222333.github.io/hotel-learning/)**　·　[系统全景图](https://duan111222333.github.io/hotel-learning/#overview)　·　[课程目录](https://duan111222333.github.io/hotel-learning/#library)

| 课堂 | 从哪里开始 |
| --- | --- |
| [七站零基础导学](https://duan111222333.github.io/hotel-learning/#start) | 第一次学，从“查两晚房价”开始，掌握一步再往下走 |
| [27 节中间件与工程课](https://duan111222333.github.io/hotel-learning/#stack) | 网关、缓存、存储、消息、稳定性、发布、监控、检索，每课配一个可调参数实验 |
| [监控实战](https://duan111222333.github.io/hotel-learning/#ops/grafana) | 模拟 Grafana 看板、PromQL 查询、日志和链路、告警与排障 |
| [六个业务场景](https://duan111222333.github.io/hotel-learning/#lab/0/0/2/0) | 试算房价、预订与取消、缓存、订单通知、酒店问答、发布排障 |
| [30 天 AI 全栈](https://duan111222333.github.io/hotel-learning/full.html) | 从 Java 变量和方法学到 Spring、SQL、前端和 AI 问答 |
| [7 天 Redis 源码](https://duan111222333.github.io/hotel-learning/redis.html) | 从 GET 跟到命令解析、字符串、字典、过期和持久化 |

## 第一次学，先试三个操作

1. 用 A 房试算两晚，点“下一步”，找出哪一步把 32000 分变成了 64000 分。
2. 把晚数改成 0，观察哪一步拦住了请求，为什么数据库没有参与。
3. 进入 [Redis 缓存实验](https://duan111222333.github.io/hotel-learning/#lab/2/0/2/0)，比较第一次查、1 秒后、4 秒后的区别。

## 浏览器与进度

手机和电脑都能直接打开网页。进度与笔记保存在当前浏览器。在“我的学习”中可备份、导入全部课程进度，也可导入两门单课的旧版备份。不同网址之间的进度不会自动同步。请不要把个人备份提交到公开仓库。

课堂使用虚构的教学场景。网页中的请求与 Redis 操作为教学模拟，没有真实支付或下单功能。部分 Java 工程实训需要配套的本地开发环境。下载本仓库并解压后，可直接打开 `index.html` 阅读。

## 从一张空图练到独立排障

1. [接通数据](https://duan111222333.github.io/hotel-learning/#ops/connect)　排查端口、路径、数据源、标签，比较无数据与零流量。
2. [查流量](https://duan111222333.github.io/hotel-learning/#ops/query)　按版本计算查价接口的请求速率。
3. [查日志和链路](https://duan111222333.github.io/hotel-learning/#ops/logs)　搜索 503，选一条请求，查看耗时分布。
4. [模拟告警](https://duan111222333.github.io/hotel-learning/#ops/alert)　改变阈值和持续时间，观察首次告警的时刻。
5. [三次独立排障](https://duan111222333.github.io/hotel-learning/#ops/case)　对比新版本错误、正常流量高峰、数据库连接池排队。

监控实战在浏览器里演算模拟数据。支持页面列出的 PromQL 模板和筛选组合，不需要连接真实监控系统。原 30 天课堂的发布数据和本实验是两组不同的练习。

## 资料与许可

- Redis 阅读材料来自 [Redis 7.2.4](https://github.com/redis/redis/tree/7.2.4)，许可全文保留在 Redis 课堂的“版本与许可”中。
- 全栈课的浏览器 SQL 实验使用 [sql.js](https://github.com/sql-js/sql.js)，许可说明随课堂内嵌。
