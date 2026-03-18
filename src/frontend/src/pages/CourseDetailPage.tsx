import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Link, useParams } from "@tanstack/react-router";
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Loader2,
  Play,
  Send,
  Star,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import type { Lesson } from "../backend.d";
import StarRating from "../components/StarRating";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddComment,
  useEnrollCourse,
  useGetComments,
  useGetCourse,
  useGetCourseRating,
  useGetLessons,
  useIsEnrolled,
  useRateCourse,
} from "../hooks/useQueries";

const LOADING_KEYS = ["l1", "l2", "l3"];

export default function CourseDetailPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const courseId = BigInt(id || "0");
  const { identity, login } = useInternetIdentity();
  const isLoggedIn = !!identity;

  const { data: course, isLoading: courseLoading } = useGetCourse(courseId);
  const { data: lessons = [], isLoading: lessonsLoading } =
    useGetLessons(courseId);
  const { data: rating } = useGetCourseRating(courseId);
  const { data: comments = [] } = useGetComments(courseId);
  const { data: enrolled } = useIsEnrolled(courseId);

  const enrollMutation = useEnrollCourse();
  const rateMutation = useRateCourse();
  const commentMutation = useAddComment();

  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [commentText, setCommentText] = useState("");
  const [showMore, setShowMore] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const currentLesson =
    activeLesson || (lessons.length > 0 ? lessons[0] : null);
  const videoUrl = currentLesson?.videoUrl || "";

  const handleEnroll = async () => {
    if (!isLoggedIn) {
      login();
      return;
    }
    try {
      await enrollMutation.mutateAsync(courseId);
      toast.success("Enrolled successfully!");
    } catch {
      toast.error("Failed to enroll");
    }
  };

  const handleRate = async (val: number) => {
    if (!isLoggedIn) {
      login();
      return;
    }
    try {
      await rateMutation.mutateAsync({ courseId, rating: BigInt(val) });
      toast.success("Rating submitted!");
    } catch {
      toast.error("Failed to rate");
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      login();
      return;
    }
    if (!commentText.trim()) return;
    try {
      await commentMutation.mutateAsync({ courseId, text: commentText.trim() });
      setCommentText("");
      toast.success("Comment added!");
    } catch {
      toast.error("Failed to add comment");
    }
  };

  if (courseLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <Skeleton className="h-8 w-64 mb-6" data-ocid="course.loading_state" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Skeleton className="aspect-video rounded-xl" />
          </div>
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div
        className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center"
        data-ocid="course.error_state"
      >
        <p className="text-muted-foreground">Course not found.</p>
        <Link to="/">
          <Button className="mt-4">Back to Courses</Button>
        </Link>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-4">
        <Link to="/" className="hover:text-primary transition-colors">
          Courses
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-foreground font-medium">{course.title}</span>
      </nav>

      <h1 className="text-2xl lg:text-3xl font-bold text-foreground mb-6">
        {course.title}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        {/* Video + Content */}
        <div className="lg:col-span-2">
          <div className="relative bg-black rounded-xl overflow-hidden aspect-video mb-6">
            {videoUrl ? (
              // biome-ignore lint/a11y/useMediaCaption: user-provided video content
              <video
                ref={videoRef}
                src={videoUrl}
                controls
                className="w-full h-full"
                data-ocid="course.canvas_target"
              />
            ) : (
              <div className="flex flex-col items-center justify-center w-full h-full text-white/60">
                <Play className="w-16 h-16 mb-3 opacity-40" />
                <p className="text-sm">
                  {lessonsLoading ? "Loading lessons..." : "No video available"}
                </p>
              </div>
            )}
          </div>

          {currentLesson && (
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-foreground mb-1">
                Episode {currentLesson.episodeNumber.toString()}:{" "}
                {currentLesson.title}
              </h2>
            </div>
          )}

          <div className="prose prose-sm max-w-none">
            <p className="text-muted-foreground">
              {showMore
                ? course.description
                : course.description.slice(0, 200) +
                  (course.description.length > 200 ? "..." : "")}
            </p>
          </div>
          {course.description.length > 200 && (
            <button
              type="button"
              onClick={() => setShowMore((v) => !v)}
              className="mt-2 text-primary text-sm font-medium flex items-center gap-1 hover:underline"
              data-ocid="course.show_more.button"
            >
              {showMore ? (
                <>
                  <ChevronUp className="w-4 h-4" /> Show less
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" /> Show more
                </>
              )}
            </button>
          )}

          {/* Enroll */}
          <div className="mt-6">
            {enrolled ? (
              <span
                className="inline-flex items-center gap-2 text-sm font-medium text-green-600 bg-green-50 px-4 py-2 rounded-full"
                data-ocid="course.enrolled.success_state"
              >
                ✓ Enrolled
              </span>
            ) : (
              <Button
                onClick={handleEnroll}
                disabled={enrollMutation.isPending}
                className="gap-2"
                data-ocid="course.enroll.button"
              >
                {enrollMutation.isPending && (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )}
                Enroll in Course
              </Button>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div>
          <Card className="border-border shadow-card sticky top-20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Course Content</CardTitle>
              <p className="text-xs text-muted-foreground">
                {lessons.length} lessons
              </p>
            </CardHeader>
            <CardContent className="p-0">
              {lessonsLoading ? (
                <div className="p-4 space-y-2">
                  {LOADING_KEYS.map((k) => (
                    <Skeleton key={k} className="h-10" />
                  ))}
                </div>
              ) : lessons.length === 0 ? (
                <p
                  className="text-sm text-muted-foreground p-4"
                  data-ocid="lessons.empty_state"
                >
                  No lessons yet.
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {lessons.map((lesson, i) => (
                    <li key={lesson.id.toString()}>
                      <button
                        type="button"
                        onClick={() => setActiveLesson(lesson)}
                        className={`w-full text-left px-4 py-3 hover:bg-secondary transition-colors flex items-center gap-3 ${
                          currentLesson?.id === lesson.id ? "bg-secondary" : ""
                        }`}
                        data-ocid={`lessons.item.${i + 1}`}
                      >
                        <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-semibold shrink-0">
                          {lesson.episodeNumber.toString()}
                        </span>
                        <span className="text-sm font-medium line-clamp-1">
                          {lesson.title}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* About + Ratings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section>
            <h3 className="text-lg font-bold mb-3">About this Course</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {course.description}
            </p>
            <div className="mt-4">
              <h4 className="font-semibold text-sm mb-2">Instructor</h4>
              <p className="text-sm text-muted-foreground">
                {course.instructor}
              </p>
            </div>
          </section>

          <section>
            <h3 className="text-lg font-bold mb-4">Ratings & Reviews</h3>
            {rating && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-6 mb-6 p-4 bg-secondary rounded-xl"
              >
                <div className="text-center">
                  <div className="text-4xl font-bold text-foreground">
                    {rating.average.toFixed(1)}
                  </div>
                  <StarRating value={rating.average} size={18} />
                  <div className="text-xs text-muted-foreground mt-1">
                    {rating.count.toString()} ratings
                  </div>
                </div>
              </motion.div>
            )}

            {isLoggedIn && (
              <div className="mb-6">
                <p className="text-sm font-medium mb-2">Rate this course:</p>
                <StarRating
                  value={
                    rating?.userRating?.[0] ? Number(rating.userRating[0]) : 0
                  }
                  interactive
                  onChange={handleRate}
                  size={24}
                />
                {rateMutation.isPending && (
                  <p
                    className="text-xs text-muted-foreground mt-1"
                    data-ocid="course.rating.loading_state"
                  >
                    Submitting…
                  </p>
                )}
              </div>
            )}

            <div className="space-y-4">
              {comments.map((c, i) => (
                <motion.div
                  key={c.id.toString()}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex gap-3"
                  data-ocid={`comments.item.${i + 1}`}
                >
                  <Avatar className="w-8 h-8 shrink-0">
                    <AvatarFallback className="text-xs bg-primary/10 text-primary">
                      {c.userId.toString().slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-foreground mb-0.5">
                      {c.userId.toString().slice(0, 10)}…
                    </p>
                    <p className="text-sm text-muted-foreground">{c.text}</p>
                  </div>
                </motion.div>
              ))}
              {comments.length === 0 && (
                <p
                  className="text-sm text-muted-foreground"
                  data-ocid="comments.empty_state"
                >
                  No reviews yet. Be the first!
                </p>
              )}
            </div>

            {isLoggedIn ? (
              <form onSubmit={handleComment} className="mt-6 flex gap-2">
                <Textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Share your thoughts..."
                  className="resize-none"
                  rows={2}
                  data-ocid="comments.textarea"
                />
                <Button
                  type="submit"
                  disabled={commentMutation.isPending || !commentText.trim()}
                  size="sm"
                  className="shrink-0"
                  data-ocid="comments.submit_button"
                >
                  {commentMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </form>
            ) : (
              <Button
                variant="outline"
                onClick={login}
                className="mt-4"
                data-ocid="comments.login.button"
              >
                Log in to leave a review
              </Button>
            )}
          </section>
        </div>

        <div>
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-sm">Course Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Instructor</span>
                <span className="font-medium">{course.instructor}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Lessons</span>
                <span className="font-medium">{lessons.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Rating</span>
                <span className="font-medium flex items-center gap-1">
                  <Star className="w-3 h-3 fill-star text-star" />
                  {rating?.average?.toFixed(1) || "N/A"}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
