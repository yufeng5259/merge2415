// 数据缓存

var DataCache = {}

DataCache._data = {}

DataCache.SetData = function (key, value) {
    DataCache._data[key] = value
}

DataCache.GetData = function (key) {
    if (DataCache.HasData(key)) {
        return DataCache._data[key]
    }
    return null
}

DataCache.HasData = function (key) {
    return DataCache._data.hasOwnProperty(key)
}

DataCache.RemoveData = function (key) {
    if (DataCache.HasData(key)) {
        DataCache._data[key] = null
        delete DataCache._data[key]
    }
}

DataCache.Clear = function () {
    DataCache._data = {}
}

export default DataCache