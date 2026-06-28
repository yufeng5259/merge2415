
//scrollview列表的数据类 用来自动生成scrollview的内容
let ScrollViewItem = require('ScrollViewItem')

cc.Class({
    extends: cc.Component,

    properties: {
        item: ScrollViewItem,
        prefab: cc.Prefab,
        startPos: 0,
        maxReuse: 0,
        centerOnChild: false,       //item停在scrollview中间

        testNumber: 0,
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad() {
        this.scrollView = this.getComponent(cc.ScrollView)

        // 隐藏初始item
        if (this.item) this.item.node.active = false

        this.itemnode = this.item ? this.item.node : this.prefab.data
        
        this.items = {}

        if (this.centerOnChild) {
            this.startPos = this.scrollView.node.width / 2
            if (this.scrollView.vertical) this.startPos = -this.scrollView.node.height / 2
        }

        this.node.on("scroll-ended", this.onScrollEnded, this)
    },

    start() {
        if (CC_DEV && this.testNumber > 0) {
            let a = []
            for (let i = 0; i < this.testNumber; i++) a.push(i)
            this.setItem(a, nullFunction)
        }
    },

    update(dt) {
        if (this.maxReuse > 0) {
            this.reuseUpdate(dt)
        }
    },

    //设置数据 data:[], initFunc:(index, id , node) => {}
    setItem(data, initFunc, options) {
        options = options || {}

        this.clear()

        this.data = data
        this.initFunc = initFunc

        let content = this.scrollView.content
        if (content.getComponent(cc.Layout) != null) {
            this.itemsContent = content
            this.itemsContent.destroyAllChildren()
        }
        if (!this.itemsContent) {
            this.itemsContent = cc.instantiate(content)
            this.itemsContent.parent = content
            this.itemsContent.x = 0
            this.itemsContent.y = 0
            this.itemsContent.destroyAllChildren()
        }
        this.itemSize = 0

        if (this.scrollView.vertical) this.itemSize = this.itemnode.height
        else this.itemSize = this.itemnode.width

        if (this.maxReuse > 0) {
            if (!this.reuseInited) {
                this.initializeReuse()
            }
            this.reuseSetInitFunc(initFunc)
            this.reuseSetData(data, options)
        }
        else {
            let index = 0
            data.forEach(function (id) {
                let itemHandle = cc.instantiate(this.item ? this.item.node : this.prefab)
                itemHandle.active = true
                itemHandle.parent = this.itemsContent
                this.items[index] = itemHandle

                if (this.scrollView.vertical) {
                    itemHandle.y = this.startPos - index * this.itemSize
                } else {
                    itemHandle.x = this.startPos + index * this.itemSize
                }

                let scItem = itemHandle.getComponent(ScrollViewItem)
                scItem.index = index
                scItem.id = id
                scItem.scrollViewTool = this
                scItem.noLazy = options.noLazy
                scItem.registerInit(initFunc)
                if (!options.noImeUpdate) scItem.update(0)

                index++
            }.bind(this))
        }

        this.ResetContentSize()

    },

    //添加数据
    addItem(data, initFunc) {
        let index = this.data.length
        this.data = this.data.concat(data)
        this.ResetContentSize()

        if (this.maxReuse > 0) {
            this.reuseUpdate(1)

            for (let i = 0; i < this.maxReuse; ++i) {
                let itemHandle = this.items[i]
                let scItem = itemHandle.getComponent(ScrollViewItem)
                scItem.setData(scItem.index, this.data[scItem.index])
                scItem.update(0)
            }
            return
        }

        let content = this.scrollView.content
        if (!this.itemsContent) {
            this.itemsContent = cc.instantiate(content)
            this.itemsContent.parent = content
            this.itemsContent.x = 0
            this.itemsContent.y = 0
            this.itemsContent.destroyAllChildren()
        }
        let itemSize = 0

        if (this.scrollView.vertical) itemSize = this.itemnode.height
        else itemSize = this.itemnode.width

        data.forEach(function (id) {
            let itemHandle = cc.instantiate(this.item ? this.item.node : this.prefab)
            itemHandle.active = true
            itemHandle.parent = this.itemsContent
            this.items[id] = itemHandle

            if (this.scrollView.vertical) {
                itemHandle.y = this.startPos - index * this.itemSize
            } else {
                itemHandle.x = this.startPos + index * this.itemSize
            }

            let scItem = itemHandle.getComponent(ScrollViewItem)
            scItem.index = index
            scItem.id = id
            scItem.scrollViewTool = this
            scItem.registerInit(initFunc)
            scItem.update(0)

            index++
        }.bind(this))

    },

    //清空列表
    clear() {
        this.items = {}
        this.data = []

        this.reuseInited = false

        let content = this.scrollView.content

        if (this.itemsContent) this.itemsContent.destroyAllChildren()

        if (this.scrollView.vertical) {
            content.height = 0
        } else {
            content.width = 0
        }

        this.scrollView._updateScrollBar(0)
    },

    ResetContentSize() {
        if (this.scrollView.content.getComponent(cc.Layout) != null) {return}
        if (this.scrollView.vertical) {
            this.scrollView.content.height = -this.startPos + this.data.length * this.itemSize
            if (this.centerOnChild) { this.scrollView.content.height -= this.itemSize - this.scrollView.node.height / 2 }
        } else {
            this.scrollView.content.width = this.startPos + this.data.length * this.itemSize
            if (this.centerOnChild) { this.scrollView.content.width -= this.itemSize - this.scrollView.node.width / 2 }
        }

        this.scrollView._updateScrollBar(0)
    },

    //判断某个item是否在显示范围内 主要用来分步加载
    isItemInView(index) {
        if (this.maxReuse > 0) return true
        
        let offset = this.scrollView.getScrollOffset()
        let min = -offset.x
        let max = -offset.x + this.scrollView.node.width
        if (this.scrollView.vertical) {
            max = -offset.y
            min = -offset.y - this.scrollView.node.height
        }

        let itemMin = this.items[index].x - this.itemnode.anchorX * this.itemSize
        let itemMax = itemMin + this.itemSize
        if (this.scrollView.vertical) {
            itemMax = this.items[index].y + (1 - this.itemnode.anchorY) * this.itemSize
            itemMin = itemMax - this.itemSize
        }

        let csize = 50
        if (itemMax > min - csize && itemMin < max + csize) { return true }
        return false
    },

    //reuse
    initializeReuse: function () {
        for (let i = 0; i < this.maxReuse; ++i) { // spawn items, we only need to do this once
            let index = i
            let itemHandle = cc.instantiate(this.item ? this.item.node : this.prefab);

            itemHandle.active = true
            itemHandle.parent = this.itemsContent
            this.items[i] = itemHandle

            if (this.scrollView.vertical) {
                itemHandle.y = this.startPos - index * this.itemSize
            } else {
                itemHandle.x = this.startPos + index * this.itemSize
            }

            let scItem = itemHandle.getComponent(ScrollViewItem)
            scItem.index = index
            scItem.id = 0
            scItem.scrollViewTool = this
        }
        this.reuseInited = true
        this.reuseUpdateTimer = 0
        if (this.scrollView.vertical) {
            let _oy = this.scrollView.content.y
            this.scrollView.content.y = 0
            let dis = this.scrollView.content.parent.getWorldPosition().y + (1-this.scrollView.content.parent.anchorY)*this.scrollView.content.parent.height - this.itemsContent.getWorldPosition().y
            this.scrollView.content.y = _oy
            this.reuseBufferZoneUp = this.itemSize + dis;
            this.reuseBufferZoneDown = - this.node.height + dis;
        } else {
            let _ox = this.scrollView.content.x
            this.scrollView.content.x = 0
            let dis = this.scrollView.content.parent.getWorldPosition().x - this.scrollView.content.parent.anchorX*this.scrollView.content.parent.width - this.itemsContent.getWorldPosition().x
            this.scrollView.content.x = _ox
            this.reuseBufferZoneUp = this.node.width + dis; //right
            this.reuseBufferZoneDown = -this.itemSize + dis; //left
        }
    },

    reuseSetInitFunc(initFunc) {
        this.initFunc = initFunc
        for (let i = 0; i < this.maxReuse; ++i) {
            this.items[i].getComponent(ScrollViewItem).registerInit(initFunc)
        }
    },

    reuseSetData(data, options) {
        options = options || {}
        
        if (this.scrollView.horizontal) this.scrollView.content.x = 0
        if (this.scrollView.vertical) this.scrollView.content.y = 0

        this.data = data
        for (let i = 0; i < this.maxReuse; ++i) {
            let itemHandle = this.items[i]
            if (this.scrollView.vertical) {
                itemHandle.y = this.startPos - i * this.itemSize
            } else {
                itemHandle.x = this.startPos + i * this.itemSize
            }

            let scItem = itemHandle.getComponent(ScrollViewItem)
            scItem.noLazy = options.noLazy
            scItem.setData(i, data[i])
            if (!options.noImeUpdate) scItem.update(0)
        }

        this.ResetContentSize()
    },

    flushData() {
        for (let index in this.items) {
            this.items[index].getComponent(ScrollViewItem).refresh()
        }
    },

    getPositionInView: function (item) {
        let viewPos = this.scrollView.content.position.add(item.position)
        if (this.scrollView.vertical) return viewPos.y + (1-item.anchorY)*this.itemSize
        return viewPos.x - item.anchorX*this.itemSize;
    },

    reuseUpdate(dt) {
        if (!this.reuseInited) return
        this.reuseUpdateTimer += dt;
        if (this.reuseUpdateTimer < 0.1) {
            return; // we don't need to do the math every frame
        }
        this.reuseUpdateTimer = 0;
        //if (this.scrollView.vertical) { if (this.scrollView.content.y == this.lastContentPos) return }
        //else { if (this.scrollView.content.x == this.lastContentPos) return }
        
        let items = this.items;
        // 如果当前content的y坐标小于上次记录值，则代表往下滚动，否则往上。
        let isDown = this.scrollView.content.x > this.lastContentPos;
        if (this.scrollView.vertical) isDown = this.scrollView.content.y < this.lastContentPos;
        // 实际创建项占了多高（即它们的高度累加）
        let offset = this.itemSize * this.maxReuse;
        let newPos = 0;

        let changed = true
        while(changed) {
            changed = false
            // 遍历数组，更新item的位置和显示
            for (let i = 0; i < this.maxReuse; ++i) {
                let viewPos = this.getPositionInView(items[i]);
                if (this.scrollView.vertical) {
                    if (isDown) {
                        // 提前计算出该item的新的y坐标
                        newPos = items[i].y + offset;
                        // 如果往下滚动时item已经超出缓冲矩形，且newPos未超出content上边界，
                        // 则更新item的坐标（即上移了一个offset的位置），同时更新item的显示内容
                        if (viewPos <= this.reuseBufferZoneDown/* && newPos <= 0*/) {
                            items[i].y=(newPos);
                            let item = items[i].getComponent(ScrollViewItem);
                            let newIndex = item.index - this.maxReuse; // update item id
                            item.setData(newIndex, this.data[newIndex]);
                            changed = true
                        }
                    } else {
                        // 提前计算出该item的新的y坐标
                        newPos = items[i].y - offset;
                        // 如果往上滚动时item已经超出缓冲矩形，且newPos未超出content下边界，
                        // 则更新item的坐标（即下移了一个offset的位置），同时更新item的显示内容
                        if (viewPos >= this.reuseBufferZoneUp/* && newPos > -this.scrollView.content.height*/) {
                            items[i].y=(newPos);
                            let item = items[i].getComponent(ScrollViewItem);
                            let newIndex = item.index + this.maxReuse;
                            item.setData(newIndex, this.data[newIndex]);
                            changed = true
                        }
                    }
                } else {
                    if (isDown) {//右
                        // 提前计算出该item的新的y坐标
                        newPos = items[i].x - offset;
                        // 如果往下滚动时item已经超出缓冲矩形，且newPos未超出content上边界，
                        // 则更新item的坐标（即上移了一个offset的位置），同时更新item的显示内容
                        if (viewPos >= this.reuseBufferZoneUp/* && newPos >= 0*/) {
                            items[i].x=(newPos);
                            let item = items[i].getComponent(ScrollViewItem);
                            let newIndex = item.index - this.maxReuse; // update item id
                            item.setData(newIndex, this.data[newIndex]);
                            changed = true
                        }
                    } else {
                        // 提前计算出该item的新的y坐标
                        newPos = items[i].x + offset;
                        // 如果往上滚动时item已经超出缓冲矩形，且newPos未超出content下边界，
                        // 则更新item的坐标（即下移了一个offset的位置），同时更新item的显示内容
                        if (viewPos <= this.reuseBufferZoneDown/* && newPos < this.scrollView.content.width*/) {
                            items[i].x=(newPos);
                            let item = items[i].getComponent(ScrollViewItem);
                            let newIndex = item.index + this.maxReuse;
                            item.setData(newIndex, this.data[newIndex]);
                            changed = true
                        }
                    }
                }
            }
            for (let i = 0; i < this.maxReuse; ++i) {
                items[i].node.zIndex = items[i].getComponent(ScrollViewItem).index
            }
        }

        // 更新lastContentPosY和总项数显示
        this.lastContentPos = this.scrollView.content.x;
        if (this.scrollView.vertical) this.lastContentPos = this.scrollView.content.y;
    },

    onScrollEnded() {
        if (this.centerOnChild) {
            let nearIndex = Math.round(-this.scrollView.content.x / this.itemSize)
            if (this.scrollView.vertical) nearIndex = Math.round(this.scrollView.content.y / this.itemSize)

            this.ScrollToIndex(nearIndex)
        }
    },

    ScrollToIndex(index) {
        let targetpos = index * this.itemSize
        let targetPos = cc.v2(-targetpos, this.scrollView.content.node.y)
        if (this.scrollView.vertical) targetPos = cc.v2(this.scrollView.content.node.x, targetpos)
        this.scrollView.content.node.runAction(cc.moveTo(this.scrollView.bounceDuration, targetPos).easing(cc.easeBackOut()))
        this.scrollView.content.node.runAction(cce.updateValue(this.scrollView.bounceDuration, () => { this.scrollView._updateScrollBar(this.scrollView._getHowMuchOutOfBoundary()); }))

    },

    /** 直接去某一项 */
    DirectToIndex(index) {
        let targetpos = index * this.itemSize
        let targetPos = cc.v2(-targetpos, this.scrollView.content.node.y)
        if (this.scrollView.vertical) targetPos = cc.v2(this.scrollView.content.node.x, targetpos)
        this.scrollView.content.node.position = targetPos
        this.scrollView._updateScrollBar(this.scrollView._getHowMuchOutOfBoundary());
        
        if (this.maxReuse > 0) {
            this.reuseUpdate(1)
        }
    },

    /** 在time时间内滚动到某一项 */
    ScrollToIndexByTime(index, time) {
        let targetpos = index * this.itemSize
        let targetPos = cc.v2(-targetpos, this.scrollView.content.node.y)
        if (this.scrollView.vertical) targetPos = cc.v2(this.scrollView.content.node.x, targetpos)
        this.scrollView.content.node.runAction(cc.moveTo(time, targetPos).easing(cc.easeBackOut()))
        this.scrollView.content.node.runAction(cce.updateValue(time, () => { this.scrollView._updateScrollBar(this.scrollView._getHowMuchOutOfBoundary()); }))
    }
});
