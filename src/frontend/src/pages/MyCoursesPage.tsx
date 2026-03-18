import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen } from "lucide-react";
import CourseCard from "../components/CourseCard";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetMyEnrolledCourses } from "../hooks/useQueries";

const LOADING_KEYS = ["l1", "l2", "l3", "l4"];

export default function MyCoursesPage() {
  const { identity, login } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const { data: courses = [], isLoading } = useGetMyEnrolledCourses();

  if (!isLoggedIn) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center">
        <BookOpen className="w-12 h-12 mx-auto mb-4 text-primary opacity-60" />
        <h2 className="text-2xl font-bold mb-2">My Learning</h2>
        <p className="text-muted-foreground mb-6">
          Log in to see your enrolled courses.
        </p>
        <Button onClick={login} data-ocid="mycourses.login.button">
          Log In
        </Button>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold mb-6" data-ocid="mycourses.page">
        My Learning
      </h1>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {LOADING_KEYS.map((k) => (
            <Skeleton
              key={k}
              className="h-64 rounded-xl"
              data-ocid="mycourses.loading_state"
            />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div
          className="text-center py-16 text-muted-foreground"
          data-ocid="mycourses.empty_state"
        >
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No enrolled courses yet</p>
          <p className="text-sm mt-1">
            Explore courses and enroll to start learning.
          </p>
          <Link to="/">
            <Button className="mt-4 gap-2" data-ocid="mycourses.explore.button">
              Explore Courses <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {courses.map((course, i) => (
            <CourseCard key={course.id.toString()} course={course} index={i} />
          ))}
        </div>
      )}
    </main>
  );
}
