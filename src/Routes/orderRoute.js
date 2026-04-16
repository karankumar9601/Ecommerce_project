const express=require("express")
const orderRouter=express.Router();
const{createOrder,getOrder,getSingleOrder,updateOrderStause,getAllOrder}=require("../Controllers/OrderDetails/productOrder")
const adminMiddleware=require("../Middleware/adminMiddleWareAuth")
const userMiddleware=require("../Middleware/useMiddleware")

orderRouter.post('/',userMiddleware,createOrder);
orderRouter.get('/my-orders',userMiddleware,getOrder);
orderRouter.get('/allOrder',adminMiddleware,getAllOrder);
orderRouter.get('/:id',adminMiddleware,getSingleOrder)
orderRouter.patch('/:id',adminMiddleware,updateOrderStause);

module.exports=orderRouter;