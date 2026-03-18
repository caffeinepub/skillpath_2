import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddLesson,
  useCreateCourse,
  useGetCourses,
  useIsCallerAdmin,
} from "../hooks/useQueries";

export default function AdminPage() {
  const { identity, login } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const { data: isAdmin, isLoading: checkingAdmin } = useIsCallerAdmin();
  const { data: courses = [] } = useGetCourses();
  const createCourse = useCreateCourse();
  const addLesson = useAddLesson();

  const [courseForm, setCourseForm] = useState({
    title: "",
    description: "",
    thumbnailUrl: "",
    instructor: "",
  });
  const [lessonForm, setLessonForm] = useState({
    courseId: "",
    episodeNumber: "",
    title: "",
    videoUrl: "",
  });

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCourse.mutateAsync(courseForm);
      toast.success("Course created!");
      setCourseForm({
        title: "",
        description: "",
        thumbnailUrl: "",
        instructor: "",
      });
    } catch {
      toast.error("Failed to create course");
    }
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addLesson.mutateAsync({
        courseId: BigInt(lessonForm.courseId),
        episodeNumber: BigInt(lessonForm.episodeNumber || "1"),
        title: lessonForm.title,
        videoUrl: lessonForm.videoUrl,
      });
      toast.success("Lesson added!");
      setLessonForm({
        courseId: "",
        episodeNumber: "",
        title: "",
        videoUrl: "",
      });
    } catch {
      toast.error("Failed to add lesson");
    }
  };

  if (!isLoggedIn) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center">
        <p className="text-muted-foreground mb-4">
          Please log in to access the admin panel.
        </p>
        <Button onClick={login} data-ocid="admin.login.button">
          Log In
        </Button>
      </main>
    );
  }

  if (checkingAdmin) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center">
        <Loader2
          className="w-8 h-8 animate-spin mx-auto text-primary"
          data-ocid="admin.loading_state"
        />
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main
        className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center"
        data-ocid="admin.error_state"
      >
        <p className="text-muted-foreground">
          You don&apos;t have admin access.
        </p>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold mb-8" data-ocid="admin.page">
        Instructor Dashboard
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-border shadow-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Plus className="w-4 h-4" /> Create Course
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <Label htmlFor="c-title">Title</Label>
                <Input
                  id="c-title"
                  value={courseForm.title}
                  onChange={(e) =>
                    setCourseForm((p) => ({ ...p, title: e.target.value }))
                  }
                  placeholder="Course title"
                  required
                  data-ocid="admin.course_title.input"
                />
              </div>
              <div>
                <Label htmlFor="c-desc">Description</Label>
                <Textarea
                  id="c-desc"
                  value={courseForm.description}
                  onChange={(e) =>
                    setCourseForm((p) => ({
                      ...p,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Course description"
                  rows={3}
                  required
                  data-ocid="admin.course_description.textarea"
                />
              </div>
              <div>
                <Label htmlFor="c-thumb">Thumbnail URL</Label>
                <Input
                  id="c-thumb"
                  value={courseForm.thumbnailUrl}
                  onChange={(e) =>
                    setCourseForm((p) => ({
                      ...p,
                      thumbnailUrl: e.target.value,
                    }))
                  }
                  placeholder="https://..."
                  data-ocid="admin.course_thumbnail.input"
                />
              </div>
              <div>
                <Label htmlFor="c-instructor">Instructor</Label>
                <Input
                  id="c-instructor"
                  value={courseForm.instructor}
                  onChange={(e) =>
                    setCourseForm((p) => ({ ...p, instructor: e.target.value }))
                  }
                  placeholder="Instructor name"
                  required
                  data-ocid="admin.course_instructor.input"
                />
              </div>
              <Button
                type="submit"
                disabled={createCourse.isPending}
                className="w-full gap-2"
                data-ocid="admin.create_course.submit_button"
              >
                {createCourse.isPending && (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )}
                Create Course
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-border shadow-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Lesson
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddLesson} className="space-y-4">
              <div>
                <Label htmlFor="l-course">Course</Label>
                <select
                  id="l-course"
                  value={lessonForm.courseId}
                  onChange={(e) =>
                    setLessonForm((p) => ({ ...p, courseId: e.target.value }))
                  }
                  className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                  required
                  data-ocid="admin.lesson_course.select"
                >
                  <option value="">Select a course</option>
                  {courses.map((c) => (
                    <option key={c.id.toString()} value={c.id.toString()}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="l-ep">Episode Number</Label>
                <Input
                  id="l-ep"
                  type="number"
                  min="1"
                  value={lessonForm.episodeNumber}
                  onChange={(e) =>
                    setLessonForm((p) => ({
                      ...p,
                      episodeNumber: e.target.value,
                    }))
                  }
                  placeholder="1"
                  required
                  data-ocid="admin.lesson_episode.input"
                />
              </div>
              <div>
                <Label htmlFor="l-title">Lesson Title</Label>
                <Input
                  id="l-title"
                  value={lessonForm.title}
                  onChange={(e) =>
                    setLessonForm((p) => ({ ...p, title: e.target.value }))
                  }
                  placeholder="Introduction to..."
                  required
                  data-ocid="admin.lesson_title.input"
                />
              </div>
              <div>
                <Label htmlFor="l-video">Video URL</Label>
                <Input
                  id="l-video"
                  value={lessonForm.videoUrl}
                  onChange={(e) =>
                    setLessonForm((p) => ({ ...p, videoUrl: e.target.value }))
                  }
                  placeholder="https://..."
                  required
                  data-ocid="admin.lesson_video.input"
                />
              </div>
              <Button
                type="submit"
                disabled={addLesson.isPending}
                className="w-full gap-2"
                data-ocid="admin.add_lesson.submit_button"
              >
                {addLesson.isPending && (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )}
                Add Lesson
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Separator className="my-8" />

      <section>
        <h2 className="text-lg font-bold mb-4">
          Existing Courses ({courses.length})
        </h2>
        {courses.length === 0 ? (
          <p
            className="text-muted-foreground text-sm"
            data-ocid="admin.courses.empty_state"
          >
            No courses yet.
          </p>
        ) : (
          <div className="space-y-2">
            {courses.map((c, i) => (
              <div
                key={c.id.toString()}
                className="flex items-center justify-between p-3 bg-secondary rounded-lg text-sm"
                data-ocid={`admin.courses.item.${i + 1}`}
              >
                <div>
                  <span className="font-medium">{c.title}</span>
                  <span className="text-muted-foreground ml-2">
                    by {c.instructor}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  ID: {c.id.toString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
