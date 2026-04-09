const uploadOnCloudinary = require("../../Middleware/uploadOnCloudinaryMidd")
const product = require("../../Model/itemsModel")
const fs = require("fs")
const path = require("path")


const addProduct = async (req, res) => {

    try {
        if (!req.file) {
            return res.json({
                success: false,
                message: "Image not found"
            })
        }

        const response = await uploadOnCloudinary(req.file.path)

        const productData = {
            ...req.body,
            image: response.secure_url,
        }
        if (!response) {
            return res.json({
                success: false,
                message: "image not save on cloudinary"
            })

        }
        const productInfo = await product.create(productData);
        if (!productInfo) {
            return res.json({
                success: false,
                message: "product information is not save in Database"
            })
        }
        return res.json({
            success: true,
            message: "product added successfully",
            data: product
        })
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        })
    }

}

const viewProduct = async (req, res) => {
    try {
        const result = await product.find();
        if (result.length==0) {
            return res.json({
                success: false,
                message: "product Details not found"
            })
        }
        return res.json({
            success: true,
            message: "All Product Fetched",
            data: result
        })
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        })
    }



}

const getSingleProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const existItems = await product.findById(id);
        if (!existItems) {
            return res.status(404).json({
                success:false,
                message:"Item not found"
            })
        }
        return res.status(200).json({
            success:true,
            message:"Items successsfully fetch",
            data:existItems
        })

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }

}

const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const existItem = await product.findById(id);
        if (!existItem) {
            return res.status(404).json({
                success: false,
                message: "product not found"
            });
        }

        if (existItem.image) {
            const imagePath = path.join(process.cwd(), existItem.image);
            try {
                await fs.unlink(imagePath);
                console.log("Image deleted successfully");
            } catch (err) {
                console.error("Image delete error:", err.message);

            }
        }


        const deletedData = await product.findByIdAndDelete(id);
        if (!deletedData) {
            return res.status(500).json({
                success: false,
                message: "Data not deleted"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Items Deleted Successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const existItem = await product.findById(id);
        if (!existItem) {
            return res.status(404).json({
                status: false,
                message: "Items Does not exist in DB"
            })
        }

        const updatedProduct = { ...req.body }
        if (req.file) {
            const response = await uploadOnCloudinary(req.file.path)
            if (res) {
                updatedProduct.image = response.secure_url;
            }
        }

        const updatedData = await product.findByIdAndUpdate(id, {$set:updatedProduct}, { new: true, runValidators: true })
        if (!updatedData) {
            return res.status(404).json({
                success: false,
                message: "Product Not updated"
            })
        }
        return res.status(200).json({
            success: true,
            message: "Product Updated Successfully"
        })

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

module.exports = { addProduct, viewProduct, getSingleProduct, deleteProduct, updateProduct }