// Disconnected Clerk client (preserved):
// import { clerkClient } from "@clerk/express"
import User from "../models/User.js"

// Middleware ( Protect Authenticated User Routes )
export const protectUser = (req, res, next) => {
    if (!req.auth?.userId) {
        return res.status(401).json({ success: false, message: 'Please sign in first' })
    }
    next()
}

// Middleware ( Protect Educator Routes )
export const protectEducator = async (req, res, next) => {

    try {

        const userId = req.auth?.userId

        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized Access' })
        }

        // Original Clerk role check (disconnected):
        // const response = await clerkClient.users.getUser(userId)
        // if (response.publicMetadata.role !== 'educator') {
        //     return res.status(403).json({success:false, message: 'Unauthorized Access'})
        // }

        const user = await User.findById(userId)

        if (!user || user.role !== 'educator') {
            return res.status(403).json({ success: false, message: 'Unauthorized Access' })
        }

        next()

    } catch (error) {
        res.json({ success: false, message: error.message })
    }

}
