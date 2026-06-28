
let AppKit = {}

AppKit.SdkManager = require('SdkManager')
AppKit.ADWrap = require('ADWrap')
AppKit.PaymentWrap = require('PaymentWrap')
AppKit.ShareWrap = require('ShareWrap')
AppKit.UserWrap = require('UserWrap')
AppKit.LogEventWrap = require('LogEventWrap')
AppKit.LeaderBoardWrap = require('LeaderBoardWrap')
AppKit.NativeWrap = require('NativeWrap')
AppKit.NotificationWrap = require('NotificationWrap')

window.AppKit = AppKit
export default AppKit