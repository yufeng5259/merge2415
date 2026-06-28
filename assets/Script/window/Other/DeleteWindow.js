
cce.Window({

    statics: {
        windowPath: "Other/DeleteWindow",
    },
    
    properties: {
        InputText :cc.EditBox,
    },

    onShow() {

        
    },

    callClose() {
        this.closeAnim()
    },

    Delete() {        
        if(this.InputText.string == "Delete")
        {
            let req = SR.SRLogin.clearProgress()
            req.Send()
        }
        else
        {
             DialogWindow.Show("Please enter correctly, case sensitive", nullFunction)
        }

    },
});