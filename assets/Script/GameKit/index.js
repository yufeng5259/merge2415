
let GameKit = {}

GameKit.NetRequest = require('./../Web/NetRequest')
GameKit.ServerRequest = require('./../Web/ServerRequest')
GameKit.BatchRequest = require('./../Web/BatchRequest')
GameKit.WebEvent = require('./../Web/WebEvent')
GameKit.DownloadRequest = require('./../Web/DownloadRequest')

GameKit.i18n = require('./i18n/i18n')
GameKit.DataCache = require('./DataCache')
GameKit.TimeUtil = require('./TimeUtil')
GameKit.StringUtil = require('./StringUtil')
GameKit.FuncTools = require('./FuncTools')
GameKit.PlayerPrefs = require('./PlayerPrefs')
GameKit.GameEvent = require('./GameEvent')
GameKit.ClockUtil = require('./ClockUtil')
GameKit.MergeUtil = require('../game/merge/MergeUtil')
GameKit.BackKeyManager = require('BackKeyManager')

GameKit.SoundManager = require('SoundManager')

GameKit.ControllerTable = require('ControllerTable')
GameKit.ChildWindowChain = require('ChildWindowChain')
GameKit.AutoWindowQueue = require('AutoWindowQueue')

global.GameKit = GameKit
export default GameKit
