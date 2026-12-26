import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Course from '../models/Course.js';
import { Purchase } from '../models/Purchase.js';
import { CourseProgress } from '../models/CourseProgress.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SEED_DB_PATH = path.resolve(__dirname, '../data/demoDatabase.json');

let seeded = false;

/**
 * Seeds MongoDB with starter demo users, courses, purchases, and progress
 * when the database is empty so a fresh deployment works immediately.
 */
export const seedDatabaseIfEmpty = async () => {
    if (seeded) return;

    const existingCourseCount = await Course.countDocuments();
    if (existingCourseCount > 0) {
        seeded = true;
        return;
    }

    if (!fs.existsSync(SEED_DB_PATH)) {
        seeded = true;
        return;
    }

    const seed = JSON.parse(fs.readFileSync(SEED_DB_PATH, 'utf-8'));

    for (const user of seed.users || []) {
        await User.findByIdAndUpdate(
            user._id,
            {
                $setOnInsert: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    imageUrl: user.imageUrl,
                    role: user.role || 'student',
                    enrolledCourses: (user.enrolledCourses || []).map((id) => new mongoose.Types.ObjectId(id))
                }
            },
            { upsert: true }
        );
    }

    for (const course of seed.courses || []) {
        await Course.findByIdAndUpdate(
            course._id,
            {
                $setOnInsert: {
                    ...course,
                    _id: new mongoose.Types.ObjectId(course._id)
                }
            },
            { upsert: true }
        );
    }

    const existingPurchases = await Purchase.countDocuments();
    if (existingPurchases === 0 && Array.isArray(seed.purchases) && seed.purchases.length > 0) {
        await Purchase.insertMany(
            seed.purchases.map(({ _id, courseId, ...rest }) => ({
                ...rest,
                courseId: new mongoose.Types.ObjectId(courseId)
            }))
        );
    }

    const existingProgress = await CourseProgress.countDocuments();
    if (existingProgress === 0 && Array.isArray(seed.courseProgress) && seed.courseProgress.length > 0) {
        await CourseProgress.insertMany(
            seed.courseProgress.map(({ _id, ...rest }) => rest)
        );
    }

    seeded = true;
};
