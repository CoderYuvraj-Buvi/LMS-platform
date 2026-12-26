import mongoose from "mongoose"
import Course from "../models/Course.js"
import { CourseProgress } from "../models/CourseProgress.js"
import { Purchase } from "../models/Purchase.js"
import User from "../models/User.js"
// Disconnected Stripe import (preserved):
// import stripe from "stripe"

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Basic Demo Login (validates email format only, persists user in MongoDB)
export const demoLogin = async (req, res) => {
    try {
        const { userId, name, email, role } = req.body || {}

        let user = null
        if (userId) {
            user = await User.findById(userId)
            if (!user) {
                return res.status(404).json({ success: false, message: 'Demo user not found' })
            }
        } else {
            const cleanEmail = String(email || '').trim()
            if (!EMAIL_REGEX.test(cleanEmail)) {
                return res.status(400).json({ success: false, message: 'Please enter a valid email address' })
            }

            user = await User.findOne({ email: new RegExp(`^${cleanEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') })

            if (!user) {
                const normalizedRole = role === 'educator' ? 'educator' : 'student'
                const newId = `user_demo_${Date.now()}`
                const starterCourse = await Course.findOne({ isPublished: true }).select('_id')

                user = await User.create({
                    _id: newId,
                    name: name?.trim() || cleanEmail.split('@')[0],
                    email: cleanEmail,
                    imageUrl: normalizedRole === 'educator' ? '/images/profile_img2.png' : '/images/profile_img.png',
                    role: normalizedRole,
                    enrolledCourses: starterCourse ? [starterCourse._id] : []
                })

                if (starterCourse) {
                    await Course.findByIdAndUpdate(starterCourse._id, {
                        $addToSet: { enrolledStudents: user._id }
                    })
                }
            }
        }

        res.json({ success: true, user })
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

// Get User Data
export const getUserData = async (req, res) => {
    try {

        const userId = req.auth.userId
        const user = await User.findById(userId)

        if (!user) {
            return res.json({ success: false, message: 'User Not Found' })
        }

        res.json({ success: true, user })

    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

// Start Course Purchase (creates pending purchase in MongoDB & redirects to Checkout page)
export const purchaseCourse = async (req, res) => {

    try {

        const { courseId } = req.body
        const userId = req.auth.userId

        if (!mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(404).json({ success: false, message: 'Course Not Found' })
        }

        const courseData = await Course.findById(courseId)
        const userData = await User.findById(userId)

        if (!userData || !courseData) {
            return res.json({ success: false, message: 'Data Not Found' })
        }

        if (userData.enrolledCourses.some((id) => id.toString() === courseData._id.toString())) {
            return res.json({ success: false, message: 'Already Enrolled in this course' })
        }

        const amount = Number((courseData.coursePrice - courseData.discount * courseData.coursePrice / 100).toFixed(2))

        const newPurchase = await Purchase.create({
            courseId: courseData._id,
            userId,
            amount,
            status: 'pending'
        })

        // Original Stripe Checkout flow (disconnected):
        // const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY)
        // const session = await stripeInstance.checkout.sessions.create({ ... })
        // res.json({ success: true, session_url: session.url });

        res.json({
            success: true,
            purchaseId: newPurchase._id,
            session_url: `/checkout/${newPurchase._id}`
        })

    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}

// Get Pending Checkout Session Details
export const getCheckoutDetails = async (req, res) => {
    try {
        const userId = req.auth.userId
        const { purchaseId } = req.params

        if (!mongoose.Types.ObjectId.isValid(purchaseId)) {
            return res.status(404).json({ success: false, message: 'Checkout session not found' })
        }

        const purchase = await Purchase.findOne({ _id: purchaseId, userId }).populate('courseId')
        if (!purchase || !purchase.courseId) {
            return res.status(404).json({ success: false, message: 'Checkout session not found' })
        }

        const course = purchase.courseId
        const educator = await User.findById(course.educator)

        res.json({
            success: true,
            checkout: {
                purchaseId: purchase._id,
                status: purchase.status,
                amount: purchase.amount,
                courseId: course._id,
                courseTitle: course.courseTitle,
                courseThumbnail: course.courseThumbnail,
                coursePrice: course.coursePrice,
                discount: course.discount,
                educatorName: educator?.name || 'Demo Educator'
            }
        })
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

// Confirm Demo Payment (simulates payment completion without Stripe)
export const confirmDemoPayment = async (req, res) => {
    try {
        const userId = req.auth.userId
        const { purchaseId } = req.body

        if (!mongoose.Types.ObjectId.isValid(purchaseId)) {
            return res.status(404).json({ success: false, message: 'Purchase not found' })
        }

        const purchase = await Purchase.findOne({ _id: purchaseId, userId })
        if (!purchase) {
            return res.status(404).json({ success: false, message: 'Purchase not found' })
        }

        const courseData = await Course.findById(purchase.courseId)
        const userData = await User.findById(userId)

        if (!courseData || !userData) {
            return res.status(404).json({ success: false, message: 'Course or user not found' })
        }

        purchase.status = 'completed'
        await purchase.save()

        if (!courseData.enrolledStudents.includes(userData._id)) {
            courseData.enrolledStudents.push(userData._id)
            await courseData.save()
        }

        if (!userData.enrolledCourses.some((id) => id.toString() === courseData._id.toString())) {
            userData.enrolledCourses.push(courseData._id)
            await userData.save()
        }

        res.json({
            success: true,
            message: 'Payment confirmed! Redirecting to your enrollments...',
            redirectUrl: '/loading/my-enrollments'
        })
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

// Users Enrolled Courses With Lecture Links
export const userEnrolledCourses = async (req, res) => {

    try {

        const userId = req.auth.userId
        const userData = await User.findById(userId).populate('enrolledCourses')

        if (!userData) {
            return res.json({ success: false, message: 'User Not Found' })
        }

        res.json({ success: true, enrolledCourses: userData.enrolledCourses })

    } catch (error) {
        res.json({ success: false, message: error.message })
    }

}

// Update User Course Progress
export const updateUserCourseProgress = async (req, res) => {

    try {

        const userId = req.auth.userId
        const { courseId, lectureId } = req.body

        const progressData = await CourseProgress.findOne({ userId, courseId })

        if (progressData) {

            if (progressData.lectureCompleted.includes(lectureId)) {
                return res.json({ success: true, message: 'Lecture Already Completed' })
            }

            progressData.lectureCompleted.push(lectureId)
            await progressData.save()

        } else {

            await CourseProgress.create({
                userId,
                courseId,
                lectureCompleted: [lectureId]
            })

        }

        res.json({ success: true, message: 'Progress Updated' })

    } catch (error) {
        res.json({ success: false, message: error.message })
    }

}

// Get User Course Progress
export const getUserCourseProgress = async (req, res) => {

    try {

        const userId = req.auth.userId
        const { courseId } = req.body

        const progressData = await CourseProgress.findOne({ userId, courseId })

        res.json({ success: true, progressData })

    } catch (error) {
        res.json({ success: false, message: error.message })
    }

}

// Add User Ratings to Course
export const addUserRating = async (req, res) => {

    const userId = req.auth.userId;
    const { courseId, rating } = req.body;

    if (!courseId || !userId || !rating || rating < 1 || rating > 5) {
        return res.json({ success: false, message: 'InValid Details' });
    }

    try {
        const course = await Course.findById(courseId);

        if (!course) {
            return res.json({ success: false, message: 'Course not found.' });
        }

        const user = await User.findById(userId);

        if (!user || !user.enrolledCourses.some((id) => id.toString() === courseId.toString())) {
            return res.json({ success: false, message: 'User has not purchased this course.' });
        }

        const existingRatingIndex = course.courseRatings.findIndex((r) => r.userId === userId);

        if (existingRatingIndex > -1) {
            course.courseRatings[existingRatingIndex].rating = rating;
        } else {
            course.courseRatings.push({ userId, rating });
        }

        await course.save();

        return res.json({ success: true, message: 'Rating added' });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};
