const { ccclass, property, executeInEditMode, requireComponent, menu } = cc._decorator;
 
@ccclass
@executeInEditMode
@requireComponent(cc.RenderComponent)
// @menu('i18n:MAIN_MENU.component.renderers/ColorAssembler2D-lamyoung.com')
export default class ColorAssembler2D extends cc.Component {
 
    @property
    _colors = [cc.Color]
    @property({ type: [cc.Color] })
    get colors() {
        return this._colors;
    }
    set colors(colors) {
        this._colors = colors;
        this._updateColors();
    }
 
    onEnable() {
        cc.director.once(cc.Director.EVENT_AFTER_DRAW, this._updateColors, this);
    }
 
    onDisable() {
        cc.director.off(cc.Director.EVENT_AFTER_DRAW, this._updateColors, this);
        this.node['_renderFlag'] |= cc['RenderFlow'].FLAG_COLOR;
    }
 
    _updateColors() {
        let cmp = this.getComponent(cc.RenderComponent);
        if (!cmp) return;
        let _assembler = cmp._assembler;
        if (!(_assembler instanceof cc['Assembler'])) return;
        let uintVerts = _assembler._renderData.uintVDatas[0];
        if (!uintVerts) return;
        let color = this.node.color;
        let floatsPerVert = _assembler.floatsPerVert;
        let colorOffset = _assembler.colorOffset;
        let count = 0;
        for (let i = colorOffset, l = uintVerts.length; i < l; i += floatsPerVert) {
            uintVerts[i] = (this.colors[count++] || color)['_val'];
        }
    }
 
 
}