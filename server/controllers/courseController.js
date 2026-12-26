import mongoose from "mongoose"
import Course from "../models/Course.js"

// Get All Courses
export const getAllCourse = async (req, res) => {
    try {

        const courses = await Course.find({ isPublished: true })
            .select(['-courseContent', '-enrolledStudents'])
            .populate({ path: 'educator', select: '-password' })

        res.json({ success: true, courses })

    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

// Get Course by Id
export const getCourseId = async (req, res) => {

    const { id } = req.params

    try {

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(404).json({ success: false, message: 'Course Not Found' })
        }

        const courseData = await Course.findById(id)
            .populate({ path: 'educator' })

        if (!courseData) {
            return res.status(404).json({ success: false, message: 'Course Not Found' })
        }

        // Remove lectureUrl if isPreviewFree is false
        const sanitizedCourse = courseData.toObject()
        sanitizedCourse.courseContent.forEach((chapter) => {
            chapter.chapterContent.forEach((lecture) => {
                if (!lecture.isPreviewFree) {
                    lecture.lectureUrl = "";
                }
            });
        });

        res.json({ success: true, courseData: sanitizedCourse })

    } catch (error) {
        res.json({ success: false, message: error.message })
    }

}
