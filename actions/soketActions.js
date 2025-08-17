const handleSocket = (socketData) => {
    return {
        type: "SOCKET",
        socketData: socketData
    }
}

export default {
    handleSocket,
}