//音频管理

var SoundManager = {}

SoundManager.SoundNames = {
    BGM_Menu: "bgm1",
    BGM_Attack: "bgm_attack",
    BGM_Raid: "bgm_raid",
    BGM_VikingBonus: "bgm_vikingbonus",
}

SoundManager.aVolume = 1
SoundManager.soundVolume = 1

var usewx = false && wxTools.usewx

SoundManager.init = function() {
    SoundManager.aVolume = parseFloat(cc.sys.localStorage.getItem("BGMSwitch"))
    if (SoundManager.aVolume !== 0 && !SoundManager.aVolume) {
        SoundManager.aVolume = 1
        cc.sys.localStorage.setItem("BGMSwitch", SoundManager.aVolume)
    }
    
    SoundManager.soundVolume = parseFloat(cc.sys.localStorage.getItem("SoundSwitch"))
    if (SoundManager.soundVolume !== 0 && !SoundManager.soundVolume) {
        SoundManager.soundVolume = 1
        cc.sys.localStorage.setItem("SoundSwitch", SoundManager.soundVolume)
    }

    cc.game.on(cc.game.EVENT_HIDE, function() {
        if (usewx) {
        } else {
            cc.audioEngine.pauseAll()
        }
    })
	
    cc.game.on(cc.game.EVENT_SHOW, function() {
        if (usewx) {
            if (SoundManager.bgm != null) SoundManager.bgm.play()
        } else {
            cc.audioEngine.resumeAll()
            if (SoundManager.bgmId != null) {
                let stat = cc.audioEngine.getState(SoundManager.bgmId)
                if (stat != cc.audioEngine.AudioState.PLAYING) {
                    SoundManager.playBgm()
                }
            }
        }
    })

    this.soundMp3LoopIds = {}
    //SoundManager.playBgm()
}

//bgm
SoundManager.BgmNum = 1
SoundManager.playBgm = function() {
    if (this.bgmName) {
        SoundManager.playBgmByName(this.bgmName)
        return
    }
    if (SoundManager.aVolume <= 0) return
    let bgmIndex = G.getRandomInt(1, SoundManager.BgmNum + 1)
    if (usewx) {
        if (SoundManager.bgm != null) {
            SoundManager.bgm.stop()
            SoundManager.bgm.destroy()
        }
        SoundManager.bgm = wx.createInnerAudioContext()
        SoundManager.bgm.autoplay = true
        SoundManager.bgm.loop = true
        SoundManager.bgm.volume = 0.7 * SoundManager.aVolume
        SoundManager.bgm.src = AppKit.SdkManager.AssetsPathToRealPath('audio/bgm/bgm' + bgmIndex.toString() + ".mp3")
        //SoundManager.bgm.play()
    } else {
        cc.audioEngine.stopAll()
        let resName = 'audio/bgm/bgm' + bgmIndex.toString()
        cce.loadRes(resName, cc.AudioClip, function(err, audio) {
            
            if (err) { return }
            SoundManager.bgmId = cc.audioEngine.play(audio, true, 0.3 * SoundManager.aVolume);
        }.bind(SoundManager));
    }
}
SoundManager.playBgmByName = function(bgmName) {
    this.bgmName = bgmName
    if (SoundManager.aVolume <= 0) return
    if (usewx) {
        if (SoundManager.bgm != null) {
            SoundManager.bgm.stop()
            SoundManager.bgm.destroy()
        }
        SoundManager.bgm = wx.createInnerAudioContext()
        SoundManager.bgm.autoplay = true
        SoundManager.bgm.loop = true
        SoundManager.bgm.volume = 0.3 * SoundManager.aVolume
        SoundManager.bgm.src = AppKit.SdkManager.AssetsPathToRealPath('audio/bgm/' + bgmName + ".mp3")
        //SoundManager.bgm.play()
    } else {
        cc.audioEngine.stopAll()
        let resName = 'audio/bgm/' + bgmName
        cce.loadRes(resName, cc.AudioClip, function(err, audio) {
            
            if (err) { return }
            SoundManager.bgmId = cc.audioEngine.play(audio, true, 0.3 * SoundManager.aVolume);
        }.bind(SoundManager));
    }
}
SoundManager.SetBgmLoop = function(lo) {

    if (usewx) {
        if (SoundManager.bgm != null) {
            SoundManager.bgm.loop = lo
        }
    } else {
        if (SoundManager.bgmId) cc.audioEngine.setLoop(SoundManager.bgmId, lo)
    }
}

//音效
SoundManager.SEs = {}
SoundManager.SECache = {}
SoundManager.playSound = function(soundName, loop = false) {
    if (SoundManager.soundVolume <= 0) return 
    if (!SoundManager.SEs.hasOwnProperty(soundName)) SoundManager.SEs[soundName] = []
    if (usewx) {
        let sound = wx.createInnerAudioContext()
        sound.loop = loop
        sound.volume = 1 * SoundManager.soundVolume
        sound.src = AppKit.SdkManager.AssetsPathToRealPath('audio/fx/' + soundName + ".mp3")
        sound.onStop(function() { sound.destroy();SoundManager.SEs[soundName].remove(sound) })
        sound.play()
        SoundManager.SEs[soundName].push(sound)
    } else {
        let _playSound = function(audio) {
            audio.addRef();
            let sid = cc.audioEngine.play(audio, loop, 1 * SoundManager.soundVolume);
            cc.audioEngine.setFinishCallback(sid, function () {SoundManager.SEs[soundName].remove(sid)});
            SoundManager.SEs[soundName].push(sid)
            var _loopsound = function(id) {
                this.soundMp3LoopIds[id] = setTimeout(() => {
                    cc.audioEngine.setCurrentTime(id, 0.05);
                    _loopsound(id)
                }, (cc.audioEngine.getDuration(id) - 0.08)*1000);
            }.bind(this)
            if (loop) { _loopsound(sid) }
        }.bind(this)
        if (SoundManager.SECache[soundName] != null) {
            _playSound(SoundManager.SECache[soundName])
        }
        else {
            let resName = 'audio/fx/' + soundName
            cce.loadRes(resName, cc.AudioClip, (err, audio) => {
                
                if (err) { return }
                SoundManager.SECache[soundName] = audio
                _playSound(audio)
            });
        }
    }
}

SoundManager.stopSound = function(soundName) {
    if (!SoundManager.SEs.hasOwnProperty(soundName)) SoundManager.SEs[soundName] = []

    for (let i = 0; i < SoundManager.SEs[soundName].length; i++) {
        if (usewx) {
            let sound = SoundManager.SEs[soundName][i]
            if (sound != null) {
                sound.stop()
                sound.destroy()
            }
        } else {
            let sid = SoundManager.SEs[soundName][i]
            if (sid != null) {
                cc.audioEngine.stop(sid);
                if (this.soundMp3LoopIds[sid] != null) {
                    clearTimeout(this.soundMp3LoopIds[sid])
                    delete this.soundMp3LoopIds[sid]
                }
            }
        }
    }
    
    SoundManager.SEs[soundName] = []
}

SoundManager.stopSoundOne = function(soundName) {
    if (!SoundManager.SEs.hasOwnProperty(soundName)) SoundManager.SEs[soundName] = []

    let i = 0
    if (SoundManager.SEs[soundName].length <= 0) return

    if (usewx) {
        let sound = SoundManager.SEs[soundName][i]
        if (sound != null) {
            sound.stop()
            sound.destroy()
        }
        SoundManager.SEs[soundName].remove(sound)
    } else {
        let sid = SoundManager.SEs[soundName][i]
        if (sid != null) {
            cc.audioEngine.stop(sid);
            if (this.soundMp3LoopIds[sid] != null) {
                clearTimeout(this.soundMp3LoopIds[sid])
                delete this.soundMp3LoopIds[sid]
            }
        }
        SoundManager.SEs[soundName].remove(sid)
    }
}

//设置mp3格式音效循环(mp3格式前面有一小段空白，造成不连贯)
SoundManager.SetSoundLoop = function(soundName) {
    if (!SoundManager.SEs.hasOwnProperty(soundName)) SoundManager.SEs[soundName] = []

    var _loopsound = function(id) {
        if (this.soundMp3LoopIds[id] != null) {
            clearTimeout(this.soundMp3LoopIds[id])
            this.soundMp3LoopIds[id] = null
        }
        this.soundMp3LoopIds[id] = setTimeout(() => {
            cc.audioEngine.setCurrentTime(id, 0.05);
            _loopsound(id)
        }, (cc.audioEngine.getDuration(id) - 0.08)*1000);
    }.bind(this)

    for (let i = 0; i < SoundManager.SEs[soundName].length; i++) {
        let sid = SoundManager.SEs[soundName][i]
        if (sid != null) {
            _loopsound(sid)
        }
    }
}

SoundManager.loadSound = function(soundName) {
    if (usewx) {
    } else {
        if (SoundManager.SECache[soundName] == null) {
            let resName = 'audio/fx/' + soundName
            cce.loadRes(resName, cc.AudioClip, (err, audio) => {
                
                if (err) { return }
                SoundManager.SECache[soundName] = audio
            });
        }
    }
}

SoundManager.preloadSound = function() {
    if (AppKit.SdkManager.IsNative()) return
    if (usewx) {
    } else {
        cc.resources.loadDir('audio/fx', cc.AudioClip, (err, audios) => {
            if (err) { return }
            audios.forEach(audio => {
                SoundManager.SECache[audio._name] = audio
            })
        });

        cc.resources.load('audio/bgm/' + SoundManager.SoundNames.BGM_Attack, cc.AudioClip, function(err, audio) {
        }.bind(SoundManager));

        cc.resources.load('audio/bgm/' + SoundManager.SoundNames.BGM_Raid, cc.AudioClip, function(err, audio) {
        }.bind(SoundManager));
    }
}

//开关
SoundManager.changeBGMSwitch = function() {
    SoundManager.aVolume = 1 - SoundManager.aVolume
    cc.sys.localStorage.setItem("BGMSwitch", SoundManager.aVolume)

    if (usewx) {
        if (SoundManager.bgm != null) {
            SoundManager.bgm.volume = 0.25 * SoundManager.aVolume
        } else {
            SoundManager.playBgm()
        }
    } else {
        
        if (SoundManager.aVolume <= 0) {
            cc.audioEngine.stopAll()
        } else {
            SoundManager.playBgm()
        }
    }
}

SoundManager.changeSoundSwitch = function() {
    SoundManager.soundVolume = 1 - SoundManager.soundVolume
    cc.sys.localStorage.setItem("SoundSwitch", SoundManager.soundVolume)
}

SoundManager.getBGMSwitch = function() {
    return SoundManager.aVolume > 0
}
SoundManager.getSoundSwitch = function() {
    return SoundManager.soundVolume > 0
}

export default SoundManager