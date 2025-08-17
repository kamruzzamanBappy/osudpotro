const transactionDetail = (transactons) => {
    return {
        type: "TRANSACTION_DETAIL",
        transactons: transactons
    }
}

export default {
    transactionDetail
}