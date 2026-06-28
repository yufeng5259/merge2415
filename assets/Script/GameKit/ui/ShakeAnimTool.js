//震动动画
var ShakeAnimTool = {
    
}
ShakeAnimTool.Shake=function(node, shakeCount){
    if(!node || shakeCount <= 0){
        return
    }
    // 停止之前的动画
    node.stopAllActions()
    // 保存原始位置
    let originalPos = cc.v2(node.position)
    // 抖动距离（可以根据需要调整）
    let shakeDistance = 10
    // 单次抖动时间
    let shakeTime = 0.05
    
    // 构建抖动序列：左移 -> 右移 -> 左移 -> 右移...
    let shakeActions = []
    for(let i = 0; i < shakeCount; i++){
        // 左移
        shakeActions.push(cc.moveBy(shakeTime, cc.v2(-shakeDistance, 0)))
        // 右移（回到中间再继续右移）
        shakeActions.push(cc.moveBy(shakeTime, cc.v2(shakeDistance * 2, 0)))
        // 回到中间
        shakeActions.push(cc.moveBy(shakeTime, cc.v2(-shakeDistance, 0)))
    }
    // 最后确保回到原始位置
    shakeActions.push(cc.moveTo(0, originalPos))
    
    // 执行抖动动画
    node.runAction(cc.sequence(shakeActions))
}
global.GameKit.ShakeAnimTool = ShakeAnimTool;
