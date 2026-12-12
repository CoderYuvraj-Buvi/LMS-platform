// Disconnected MongoDB models & Stripe for demo mode (preserved):
// import Course from "../models/Course.js"
// import { CourseProgress } from "../models/CourseProgress.js"
// import { Purchase } from "../models/Purchase.js"
// import User from "../models/User.js"
// import stripe from "stripe"
import { readDemoDB, writeDemoDB } from "../configs/demoDb.js"

// Basic Demo Login (no authentication / password required)
export const demoLogin = async (req, res) => {
    try {
        const { userId, name, email, role } = req.body || {}
        const db = readDemoDB()

        let user = null
        if (userId) {
            user = db.users.find((u) => u._id === userId)
        } else if (email) {
            user = db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase())
        }

        if (!user) {
            const normalizedRole = role === 'educator' ? 'educator' : 'student'
            const newId = `user_demo_${Date.now()}`
            user = {
                _id: newId,
                name: name?.trim() || 'Guest User',
                email: email?.trim() || `${newId}@edemy.demo`,
                imageUrl: normalizedRole === 'educator' ? '/images/profile_img2.png' : '/images/profile_img.png',
                role: normalizedRole,
                enrolledCourses: ['605c72efb3f1c2b1f8e4e1a1']
            }
            db.users.push(user)

            const starterCourse = db.courses.find((c) => c._id === '605c72efb3f1c2b1f8e4e1a1')
            if (starterCourse && !starterCourse.enrolledStudents.includes(user._id)) {
                starterCourse.enrolledStudents.push(user._id)
            }
            writeDemoDB(db)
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
        const db = readDemoDB()
        const user = db.users.find((u) => u._id === userId)

        if (!user) {
            return res.json({ success: false, message: 'User Not Found' })
        }

        res.json({ success: true, user })

    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

// Purchase Course (Stripe disconnected — enrolls directly in demo database)
export const purchaseCourse = async (req, res) => {

    try {

        const { courseId } = req.body
        const userId = req.auth.userId

        const db = readDemoDB()
        const courseData = db.courses.find((c) => c._id === courseId)
        const userData = db.users.find((u) => u._id === userId)

        if (!userData || !courseData) {
            return res.json({ success: false, message: 'Data Not Found' })
        }

        const amount = Number((courseData.coursePrice - courseData.discount * courseData.coursePrice / 100).toFixed(2))

        const newPurchase = {
            _id: `purchase_${Date.now()}`,
            courseId: courseData._id,
            userId,
            amount,
            status: 'completed',
            createdAt: new Date().toISOString()
        }
        db.purchases.push(newPurchase)

        if (!courseData.enrolledStudents.includes(userData._id)) {
            courseData.enrolledStudents.push(userData._id)
        }
        if (!userData.enrolledCourses.includes(courseData._id)) {
            userData.enrolledCourses.push(courseData._id)
        }

        writeDemoDB(db)

        // Original Stripe Checkout flow (disconnected):
        // const stripeInstance = new stripe(process.env.STRIPE_SECRET_KEY)
        // const session = await stripeInstance.checkout.sessions.create({ ... })
        // res.json({ success: true, session_url: session.url });

        res.json({
            success: true,
            enrolled: true,
            message: 'Enrolled successfully (Demo Mode — Stripe disconnected)'
        })

    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}

// Users Enrolled Courses With Lecture Links
export const userEnrolledCourses = async (req, res) => {

    try {

        const userId = req.auth.userId
        const db = readDemoDB()
        const userData = db.users.find((u) => u._id === userId)

        if (!userData) {
            return res.json({ success: false, message: 'User Not Found' })
        }

        const enrolledCourses = userData.enrolledCourses
            .map((courseId) => db.courses.find((c) => c._id === courseId))
            .filter(Boolean)

        res.json({ success: true, enrolledCourses })

    } catch (error) {
        res.json({ success: false, message: error.message })
    }

}

// Update User Course Progress
export const updateUserCourseProgress = async (req, res) => {

    try {

        const userId = req.auth.userId
        const { courseId, lectureId } = req.body

        const db = readDemoDB()
        let progressData = db.courseProgress.find((p) => p.userId === userId && p.courseId === courseId)

        if (progressData) {

            if (progressData.lectureCompleted.includes(lectureId)) {
                return res.json({ success: true, message: 'Lecture Already Completed' })
            }

            progressData.lectureCompleted.push(lectureId)

        } else {

            db.courseProgress.push({
                _id: `progress_${Date.now()}`,
                userId,
                courseId,
                completed: false,
                lectureCompleted: [lectureId]
            })

        }

        writeDemoDB(db)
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

        const db = readDemoDB()
        const progressData = db.courseProgress.find((p) => p.userId === userId && p.courseId === courseId) || null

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
        const db = readDemoDB()
        const course = db.courses.find((c) => c._id === courseId);

        if (!course) {
            return res.json({ success: false, message: 'Course not found.' });
        }

        const user = db.users.find((u) => u._id === userId);

        if (!user || !user.enrolledCourses.includes(courseId)) {
            return res.json({ success: false, message: 'User has not purchased this course.' });
        }

        const existingRatingIndex = course.courseRatings.findIndex((r) => r.userId === userId);

        if (existingRatingIndex > -1) {
            course.courseRatings[existingRatingIndex].rating = rating;
        } else {
            course.courseRatings.push({ userId, rating });
        }

        writeDemoDB(db)
        return res.json({ success: true, message: 'Rating added' });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};
