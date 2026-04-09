const express=require("express")
const orderRouter=express.Router();
const{createOrder,getOrder,getSingleOrder,updateOrderStause,getAllOrder}=require("../Controllers/OrderDetails/productOrder")
const adminMiddleware=require("../Middleware/adminMiddleWareAuth")

orderRouter.post('/',adminMiddleware,createOrder);
orderRouter.get('/my-orders',adminMiddleware,getOrder);
orderRouter.get('/allOrder',adminMiddleware,getAllOrder);
orderRouter.get('/:id',adminMiddleware,getSingleOrder)
orderRouter.patch('/:id/status',adminMiddleware,updateOrderStause);

module.exports=orderRouter;