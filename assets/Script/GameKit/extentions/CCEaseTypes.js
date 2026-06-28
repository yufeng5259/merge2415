var CCEaseTypes = {}

CCEaseTypes.Types = cc.Enum({
    linear: 0,                      //直线匀速
    easeIn: 1,                      //由慢到快 (rate: 3.0)
    easeOut: 2,                     //由快到慢
    easeInOut: 3,                   //慢到快，然后慢
    easeExponentialIn: 4,           //按指数函数缓动进入
    easeExponentialOut: 5,          //按指数函数缓动退出
    easeExponentialInOut: 6,        //按指数函数缓动进入并退出
    easeSineIn: 7,                  //按正弦函数缓动进入
    easeSineOut: 8,                 //按正弦函数缓动退出
    easeSineInOut: 9,               //按正弦函数缓动进入并退出
    easeElasticIn: 10,              //按弹性曲线缓动进入 (rate: 0.3)
    easeElasticOut: 11,             //按弹性曲线缓动退出
    easeElasticInOut: 12,           //按弹性曲线缓动进入并退出
    easeBounceIn: 13,               //按弹跳动作缓动进入
    easeBounceOut: 14,              //按弹跳动作缓动退出
    easeBounceInOut: 15,            //按弹跳动作缓动进入并退出
    easeBackIn: 16,                 //在相反的方向缓慢移动，然后加速到正确的方向 (rate: 1.70158)
    easeBackOut: 17,                //快速移动超出目标，然后慢慢回到目标点
    easeBackInOut: 18,              //在相反的方向缓慢移动，加速到正确的方向后快速移动超出目标，然后慢慢回到目标点
    easeQuadraticActionIn: 19,      //按二次函数缓动进入
    easeQuadraticActionOut: 20,     //按二次函数缓动退出
    easeQuadraticActionInOut: 21,   //按二次函数缓动进入并退出
    easeQuarticActionIn: 22,        //按四次函数缓动进入
    easeQuarticActionOut: 23,       //按四次函数缓动退出
    easeQuarticActionInOut: 24,     //按四次函数缓动进入并退出
    easeQuinticActionIn: 25,        //按五次函数缓动进入
    easeQuinticActionOut: 26,       //按五次函数缓动退出
    easeQuinticActionInOut: 27,     //按五次函数缓动进入并退出
    easeCircleActionIn: 28,         //按圆形曲线缓动进入
    easeCircleActionOut: 29,        //按圆形曲线缓动退出
    easeCircleActionInOut: 30,      //按圆形曲线缓动进入并退出
    easeCubicActionIn: 31,          //按三次函数缓动进入
    easeCubicActionOut: 32,         //按三次函数缓动退出
    easeCubicActionInOut: 33,       //按三次函数缓动进入并退出
    easeBezierAction: 34,           //按贝塞尔曲线缓动的动作
})

CCEaseTypes.GetEasing = function(t, ...args) {
    switch(t) {
        case (CCEaseTypes.Types.easeIn): {
            return cc.easeIn(args[0] || 2)
        }
        case (CCEaseTypes.Types.easeOut): {
            return cc.easeOut(args[0] || 2)
        }
        case (CCEaseTypes.Types.easeInOut): {
            return cc.easeInOut(args[0] || 2)
        }
        case (CCEaseTypes.Types.easeExponentialIn): {
            return cc.easeExponentialIn()
        }
        case (CCEaseTypes.Types.easeExponentialOut): {
            return cc.easeExponentialOut()
        }
        case (CCEaseTypes.Types.easeExponentialInOut): {
            return cc.easeExponentialInOut()
        }
        case (CCEaseTypes.Types.easeSineIn): {
            return cc.easeSineIn()
        }
        case (CCEaseTypes.Types.easeSineOut): {
            return cc.easeSineOut()
        }
        case (CCEaseTypes.Types.easeSineInOut): {
            return cc.easeSineInOut()
        }
        case (CCEaseTypes.Types.easeElasticIn): {
            return cc.easeElasticIn(args[0] || 0.3)
        }
        case (CCEaseTypes.Types.easeElasticOut): {
            return cc.easeElasticOut(args[0] || 0.3)
        }
        case (CCEaseTypes.Types.easeElasticInOut): {
            return cc.easeElasticInOut(args[0] || 0.3)
        }
        case (CCEaseTypes.Types.easeBounceIn): {
            return cc.easeBounceIn()
        }
        case (CCEaseTypes.Types.easeBounceOut): {
            return cc.easeBounceOut()
        }
        case (CCEaseTypes.Types.easeBounceInOut): {
            return cc.easeBounceInOut()
        }
        case (CCEaseTypes.Types.easeBackIn): {
            return cc.easeBackIn(args[0] || 1.70158)
        }
        case (CCEaseTypes.Types.easeBackOut): {
            return cc.easeBackOut(args[0] || 1.70158)
        }
        case (CCEaseTypes.Types.easeBackInOut): {
            return cc.easeBackInOut(args[0] || 1.70158)
        }
        case (CCEaseTypes.Types.easeQuadraticActionIn): {
            return cc.easeQuadraticActionIn()
        }
        case (CCEaseTypes.Types.easeQuadraticActionOut): {
            return cc.easeQuadraticActionOut()
        }
        case (CCEaseTypes.Types.easeQuadraticActionInOut): {
            return cc.easeQuadraticActionInOut()
        }
        case (CCEaseTypes.Types.easeQuarticActionIn): {
            return cc.easeQuarticActionIn()
        }
        case (CCEaseTypes.Types.easeQuarticActionOut): {
            return cc.easeQuarticActionOut()
        }
        case (CCEaseTypes.Types.easeQuarticActionInOut): {
            return cc.easeQuarticActionInOut()
        }
        case (CCEaseTypes.Types.easeQuinticActionIn): {
            return cc.easeQuinticActionIn()
        }
        case (CCEaseTypes.Types.easeQuinticActionOut): {
            return cc.easeQuinticActionOut()
        }
        case (CCEaseTypes.Types.easeQuinticActionInOut): {
            return cc.easeQuinticActionInOut()
        }
        case (CCEaseTypes.Types.easeCircleActionIn): {
            return cc.easeCircleActionIn()
        }
        case (CCEaseTypes.Types.easeCircleActionOut): {
            return cc.easeCircleActionOut()
        }
        case (CCEaseTypes.Types.easeCircleActionInOut): {
            return cc.easeCircleActionInOut()
        }
        case (CCEaseTypes.Types.easeCubicActionIn): {
            return cc.easeCubicActionIn()
        }
        case (CCEaseTypes.Types.easeCubicActionOut): {
            return cc.easeCubicActionOut()
        }
        case (CCEaseTypes.Types.easeCubicActionInOut): {
            return cc.easeCubicActionInOut()
        }
        case (CCEaseTypes.Types.easeBezierAction): {
            return cc.easeBezierAction(args[1], args[2], args[3], args[4])
        }
    }
    return cce.linear()
}

cce.CCEaseTypes = CCEaseTypes

cce.linear = function () {
    return {
        easing: function (dt) {
            return dt;
        },
        reverse: function(){
            return cce.linear();
        }
    };
};