import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;

export type UserRole = { admin: null } | { user: null } | { guest: null };

export interface Course {
    id: bigint;
    title: string;
    description: string;
    thumbnailUrl: string;
    instructor: string;
}

export interface Lesson {
    id: bigint;
    courseId: bigint;
    episodeNumber: bigint;
    title: string;
    videoUrl: string;
}

export interface Comment {
    id: bigint;
    userId: Principal;
    courseId: bigint;
    text: string;
    timestamp: bigint;
}

export interface RatingSummary {
    average: number;
    count: bigint;
    userRating: [] | [bigint];
}

export interface backendInterface {
    _initializeAccessControlWithSecret(userSecret: string): Promise<void>;
    getCallerUserRole(): Promise<UserRole>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    isCallerAdmin(): Promise<boolean>;

    createCourse(title: string, description: string, thumbnailUrl: string, instructor: string): Promise<bigint>;
    updateCourse(id: bigint, title: string, description: string, thumbnailUrl: string, instructor: string): Promise<boolean>;
    getCourses(): Promise<Course[]>;
    getCourse(id: bigint): Promise<[] | [Course]>;

    addLesson(courseId: bigint, episodeNumber: bigint, title: string, videoUrl: string): Promise<bigint>;
    getLessons(courseId: bigint): Promise<Lesson[]>;

    rateCourse(courseId: bigint, rating: bigint): Promise<void>;
    getCourseRating(courseId: bigint): Promise<RatingSummary>;

    addComment(courseId: bigint, text: string): Promise<bigint>;
    getComments(courseId: bigint): Promise<Comment[]>;

    enrollCourse(courseId: bigint): Promise<void>;
    getMyEnrolledCourses(): Promise<Course[]>;
    isEnrolled(courseId: bigint): Promise<boolean>;
}
