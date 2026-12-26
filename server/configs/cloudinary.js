import { v2 as cloudinary } from 'cloudinary'

let configured = false

const connectCloudinary = async () => {
    if (configured) return

    if (!process.env.CLOUDINARY_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_SECRET_KEY) {
        throw new Error('Cloudinary environment variables are not configured')
    }

    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_SECRET_KEY
    })

    configured = true
}

export default connectCloudinary
