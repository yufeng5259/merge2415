const { ccclass } = cc._decorator;

declare const CC_EDITOR: boolean;
declare const Editor: any;

/** 与 db://assets/resources/... 对应的 resources 路径（不含 resources/ 前缀） */
const RES_BUILD_BASE = "res/village/buildPrefabs";
const RES_TEX_LOCK_CLOUD = "res/village/texture/lockbuilding";
const RES_TEX_LOCK_BG = "res/village/texture/lockBG";
/** 运行态字体；若工程里没有，保持 null 并在 loadFont 里走 resources 或跳过 */
const FONT_RES_PATH = "LiveData/COMICZ";

@ccclass()
export default class LoadElementNode extends cc.Component {
    private buildMaxLevel = 5;
    private build_name = "";

    /**
     * 由 MapNode 调用：先加载本建筑所需资源，再在外部调用 MapElementNode.initData
     */
    setupBuildId(buildID: number): Promise<void> {
        this.build_name = String(buildID);
        return this.loadAllAssets();
    }

    private loadAllAssets(): Promise<void> {
        const ln = this.node.getChildByName("levelNode");
        const lock1 = this.node.getChildByName("lockIcon");
        if (!ln || !lock1) {
            return Promise.reject(new Error("LoadElementNode: 缺少 levelNode 或 lockIcon"));
        }
        lock1.active = true;

        const lockNode = lock1.getChildByName("mask");
        const lvNode = lock1.getChildByName("lv");
        const lvBg = lock1.getChildByName("bg");
        const coinBarNode = this.node.getChildByName("coinBar");

        const promises: Promise<void>[] = [];

        for (let index = 0; index < this.buildMaxLevel; index++) {
            for (const spf_name of [`${index + 1}`, `${1}z`]) {
                const dbUrl = `db://assets/resources/${RES_BUILD_BASE}/${this.build_name}/res/${spf_name}.png/${spf_name}`;
                const resUrl = `${RES_BUILD_BASE}/${this.build_name}/res/${spf_name}`;
                promises.push(
                    this.loadSpriteFrame(dbUrl, resUrl).then((spf) => {                        
                        this.applySpriteToLevel(ln, index, spf_name, spf);
                    })
                );
            }
        }

        promises.push(
            this.loadSpriteFrame(
                `db://assets/resources/${RES_TEX_LOCK_CLOUD}.png/lockbuilding`,
                RES_TEX_LOCK_CLOUD
            ).then((spf) => {
                if (lockNode) {
                    const sp = lockNode.getComponent(cc.Sprite);
                    if (sp) {
                        sp.spriteFrame = spf;
                        sp.sizeMode = cc.Sprite.SizeMode.RAW;
                        sp.trim = false;
                    }
                    lockNode.opacity = 150;
                }
            })
        );

        promises.push(this.loadFont().then((font) => {
            if (!font || !lvNode) return;
            const lvLab = lvNode.getComponent(cc.Label);
            if (!lvLab) return;
            let lvlabOut = lvLab.getComponent(cc.LabelOutline);
            lvNode.y = -20;
            lvNode.x = 0;
            lvNode.width = 62;
            lvNode.height = 30;
            lvLab.font = font;
            lvLab.useSystemFont = false;
            lvLab.fontSize = 20;
            lvLab.lineHeight = 30;
            lvNode.color = new cc.Color(255, 255, 255, 255);
            if (!lvlabOut) {
                lvlabOut = lvNode.addComponent(cc.LabelOutline);
            }
            lvlabOut.color = new cc.Color(113, 125, 173, 255);
            lvlabOut.width = 3;
        }));

        promises.push(
            this.loadSpriteFrame(
                `db://assets/resources/${RES_TEX_LOCK_BG}.png/lockBG`,
                RES_TEX_LOCK_BG
            ).then((spf) => {
                if (lvBg) {
                    lvBg.width = 70;
                    lvBg.height = 85;
                    lvBg.y = -6.7;
                    lvBg.x = 0;
                    const sp = lvBg.getComponent(cc.Sprite);
                    if (sp) {
                        sp.spriteFrame = spf;
                        sp.sizeMode = cc.Sprite.SizeMode.RAW;
                        sp.trim = false;
                    }
                }
            })
        );

        return Promise.all(promises).then(() => {
            if (coinBarNode) {
                coinBarNode.active = false;
            }
        });
    }

    private applySpriteToLevel(ln: cc.Node, index: number, spf_name: string, spf: cc.SpriteFrame) {
        const level = ln.getChildByName(`level${index + 1}`);
        if (!level) return;
        const hparent = /z/g.test(spf_name)
            ? level.getChildByName("handle_dam")
            : level.getChildByName("handle");
        if (!hparent) return;

        let target = hparent.getChildByName(spf_name);
        if (target) {
            const sp = target.getComponent(cc.Sprite);
            if (sp) {
                sp.spriteFrame = spf;
                sp.sizeMode = cc.Sprite.SizeMode.RAW;
                sp.trim = false;
            }
        } else {
            const n = new cc.Node(spf_name);
            const sp = n.addComponent(cc.Sprite);
            sp.spriteFrame = spf;
            sp.sizeMode = cc.Sprite.SizeMode.RAW;
            sp.trim = false;
            n.parent = hparent;
        }
    }

    private loadSpriteFrame(dbUrl: string, resUrl: string): Promise<cc.SpriteFrame> {
        return new Promise((resolve, reject) => {
            if (CC_EDITOR && typeof Editor !== "undefined" && Editor.assetdb && Editor.assetdb.remote) {
                const uuid = Editor.assetdb.remote.urlToUuid(dbUrl);
                if (!uuid) {
                    reject(new Error("LoadElementNode: urlToUuid 失败 " + dbUrl));
                    return;
                }
                cc.assetManager.loadAny(uuid, (err: Error | null, spf: cc.SpriteFrame) => {
                    if (err) reject(err);
                    else resolve(spf);
                });
            } else {
                cc.resources.load(resUrl, cc.SpriteFrame, (err: Error | null, spf: cc.SpriteFrame) => {
                    if (err) reject(err);
                    else resolve(spf);
                });
            }
        });
    }

    private loadFont(): Promise<cc.Font | null> {
        return new Promise((resolve) => {
            if (CC_EDITOR && typeof Editor !== "undefined" && Editor.assetdb && Editor.assetdb.remote) {
                const uuid = Editor.assetdb.remote.urlToUuid("db://assets/LiveData/COMICZ.TTF");
                if (!uuid) {
                    resolve(null);
                    return;
                }
                cc.assetManager.loadAny(uuid, (err: Error | null, ttf: cc.Font) => {
                    if (err) resolve(null);
                    else resolve(ttf);
                });
            } else {
                cc.resources.load(FONT_RES_PATH, cc.Font, (err: Error | null, font: cc.Font) => {
                    if (err) resolve(null);
                    else resolve(font);
                });
            }
        });
    }
}