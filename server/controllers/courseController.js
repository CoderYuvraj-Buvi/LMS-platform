// Disconnected MongoDB model import for demo mode:
// import Course from "../models/Course.js"
import { readDemoDB } from "../configs/demoDb.js"

// Get All Courses
export const getAllCourse = async (req, res) => {
    try {
        // Original MongoDB query (disconnected):
        // const courses = await Course.find({ isPublished: true })
        //     .select(['-courseContent', '-enrolledStudents'])
        //     .populate({ path: 'educator', select: '-password' })

        const db = readDemoDB()
        const courses = db.courses
            .filter((course) => course.isPublished)
            .map((course) => {
                const educator = db.users.find((u) => u._id === course.educator) || {
                    _id: course.educator,
                    name: 'Demo Educator',
                    imageUrl: '/images/profile_img2.png'
                }
                const { courseContent, enrolledStudents, ...rest } = course
                return {
                    ...rest,
                    educator: {
                        _id: educator._id,
                        name: educator.name,
                        email: educator.email,
                        imageUrl: educator.imageUrl
                    }
                }
            })

        res.json({ success: true, courses })

    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

// Get Course by Id
export const getCourseId = async (req, res) => {

    const { id } = req.params

    try {
        // Original MongoDB query (disconnected):
        // const courseData = await Course.findById(id)
        //     .populate({ path: 'educator'})

        const db = readDemoDB()
        const foundCourse = db.courses.find((c) => c._id === id)

        if (!foundCourse) {
            return res.status(404).json({ success: false, message: 'Course Not Found' })
        }

        const educator = db.users.find((u) => u._id === foundCourse.educator) || {
            _id: foundCourse.educator,
            name: 'Demo Educator',
            imageUrl: '/images/profile_img2.png'
        }

        const courseData = {
            ...foundCourse,
            educator: {
                _id: educator._id,
                name: educator.name,
                email: educator.email,
                imageUrl: educator.imageUrl
            },
            courseContent: foundCourse.courseContent.map((chapter) => ({
                ...chapter,
                chapterContent: chapter.chapterContent.map((lecture) => ({
                    ...lecture,
                    // Remove lectureUrl if isPreviewFree is false
                    lectureUrl: lecture.isPreviewFree ? lecture.lectureUrl : ''
                }))
            }))
        }

        res.json({ success: true, courseData })

    } catch (error) {
        res.json({ success: false, message: error.message })
    }

}
