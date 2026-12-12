// Disconnected Cloudinary, MongoDB models, and Clerk for demo mode (preserved):
// import { v2 as cloudinary } from 'cloudinary'
// import Course from '../models/Course.js';
// import { Purchase } from '../models/Purchase.js';
// import User from '../models/User.js';
// import { clerkClient } from '@clerk/express'
import { readDemoDB, writeDemoDB } from '../configs/demoDb.js'

// Update role to educator (Demo DB)
export const updateRoleToEducator = async (req, res) => {

    try {

        const userId = req.auth.userId

        // Original Clerk metadata update (disconnected):
        // await clerkClient.users.updateUserMetadata(userId, {
        //     publicMetadata: { role: 'educator' },
        // })

        const db = readDemoDB()
        const user = db.users.find((u) => u._id === userId)

        if (!user) {
            return res.json({ success: false, message: 'User Not Found' })
        }

        user.role = 'educator'
        writeDemoDB(db)

        res.json({ success: true, message: 'You can publish a course now' })

    } catch (error) {
        res.json({ success: false, message: error.message })
    }

}

// Add New Course (Demo DB, uses fallback local thumbnail instead of Cloudinary)
export const addCourse = async (req, res) => {

    try {

        const { courseData } = req.body
        const imageFile = req.file
        const educatorId = req.auth.userId

        if (!imageFile) {
            return res.json({ success: false, message: 'Thumbnail Not Attached' })
        }

        const parsedCourseData = JSON.parse(courseData)

        // Original Cloudinary upload (disconnected):
        // const imageUpload = await cloudinary.uploader.upload(imageFile.path)
        // newCourse.courseThumbnail = imageUpload.secure_url

        const db = readDemoDB()
        const newCourse = {
            _id: `course_${Date.now()}`,
            ...parsedCourseData,
            educator: educatorId,
            isPublished: true,
            courseThumbnail: '/images/course_1.png',
            courseRatings: [],
            enrolledStudents: [],
            createdAt: new Date().toISOString()
        }

        db.courses.push(newCourse)
        writeDemoDB(db)

        res.json({ success: true, message: 'Course Added (Demo Mode)' })

    } catch (error) {

        res.json({ success: false, message: error.message })

    }
}

// Get Educator Courses
export const getEducatorCourses = async (req, res) => {
    try {

        const educator = req.auth.userId
        const db = readDemoDB()
        const courses = db.courses.filter((c) => c.educator === educator)

        res.json({ success: true, courses })

    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

// Get Educator Dashboard Data (Total Earning, Enrolled Students, No. of Courses)
export const educatorDashboardData = async (req, res) => {
    try {
        const educator = req.auth.userId;
        const db = readDemoDB();

        const courses = db.courses.filter((c) => c.educator === educator);
        const totalCourses = courses.length;
        const courseIds = new Set(courses.map((course) => course._id));

        // Calculate total earnings from completed purchases
        const purchases = db.purchases.filter(
            (purchase) => courseIds.has(purchase.courseId) && purchase.status === 'completed'
        );

        const totalEarnings = purchases.reduce((sum, purchase) => sum + Number(purchase.amount), 0);

        // Collect enrolled students with their course titles
        const enrolledStudentsData = [];
        for (const course of courses) {
            const students = db.users
                .filter((u) => course.enrolledStudents.includes(u._id))
                .map((u) => ({
                    _id: u._id,
                    name: u.name,
                    imageUrl: u.imageUrl
                }));

            students.forEach((student) => {
                enrolledStudentsData.push({
                    courseTitle: course.courseTitle,
                    student
                });
            });
        }

        res.json({
            success: true,
            dashboardData: {
                totalEarnings,
                enrolledStudentsData,
                totalCourses
            }
        });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// Get Enrolled Students Data with Purchase Data
export const getEnrolledStudentsData = async (req, res) => {
    try {
        const educator = req.auth.userId;
        const db = readDemoDB();

        const courses = db.courses.filter((c) => c.educator === educator);
        const courseMap = new Map(courses.map((course) => [course._id, course]));

        const purchases = db.purchases.filter(
            (purchase) => courseMap.has(purchase.courseId) && purchase.status === 'completed'
        );

        const enrolledStudents = purchases.map((purchase) => {
            const student = db.users.find((u) => u._id === purchase.userId) || {
                _id: purchase.userId,
                name: 'Demo Student',
                imageUrl: '/images/profile_img.png'
            };
            const course = courseMap.get(purchase.courseId);
            return {
                student: {
                    _id: student._id,
                    name: student.name,
                    imageUrl: student.imageUrl
                },
                courseTitle: course?.courseTitle || 'Course',
                purchaseDate: purchase.createdAt
            };
        });

        res.json({
            success: true,
            enrolledStudents
        });

    } catch (error) {
        res.json({
            success: false,
            message: error.message
        });
    }
};
