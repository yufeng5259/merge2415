/**
 * MergeItem 上各扩展能力的 key，供 getCapability / 外部逻辑使用。
 * 新增棋子能力时在此增加常量，并实现对应 Capability 后在 MergeItem 中注册。
 */
module.exports = {
    /** 服务器生成器：冷却、置灰、可产出闪光等 */
    GENERATOR: 'generator',
}
