import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useSearch } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Camera,
  Mic,
  Palette,
  TrendingUp,
  Volume2,
} from "lucide-react";
import { motion } from "motion/react";
import CourseCard from "../components/CourseCard";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetCourses } from "../hooks/useQueries";

const CATEGORIES = [
  { label: "Design", icon: Palette, color: "bg-purple-50 text-purple-600" },
  { label: "Marketing", icon: TrendingUp, color: "bg-green-50 text-green-600" },
  { label: "Business", icon: Briefcase, color: "bg-orange-50 text-orange-600" },
  { label: "Photography", icon: Camera, color: "bg-yellow-50 text-yellow-600" },
  { label: "Dubbing", icon: Mic, color: "bg-pink-50 text-pink-600" },
  { label: "Voice", icon: Volume2, color: "bg-blue-50 text-blue-600" },
];

const LOADING_KEYS = ["l1", "l2", "l3", "l4"];

export default function HomePage() {
  const search = useSearch({ strict: false }) as { q?: string };
  const searchQuery = (search.q || "").toLowerCase();
  const { data: courses = [], isLoading } = useGetCourses();
  const { login, loginStatus } = useInternetIdentity();

  const filteredCourses = searchQuery
    ? courses.filter(
        (c) =>
          c.title.toLowerCase().includes(searchQuery) ||
          c.instructor.toLowerCase().includes(searchQuery) ||
          c.description.toLowerCase().includes(searchQuery),
      )
    : courses;

  return (
    <main>
      {/* Hero */}
      <section className="bg-secondary py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-4xl lg:text-5xl font-bold text-foreground leading-tight mb-5">
                Learn new skills,
                <br />
                <span className="text-primary">advance your career</span>
              </h1>
              <p className="text-base text-muted-foreground mb-8 max-w-md">
                Access thousands of high-quality courses taught by world-class
                instructors. Learn at your own pace, anywhere, anytime.
              </p>
              <div className="flex items-center gap-3">
                <Button
                  size="lg"
                  className="gap-2"
                  onClick={login}
                  disabled={loginStatus === "logging-in"}
                  data-ocid="hero.signup.button"
                >
                  Start Learning <ArrowRight className="w-4 h-4" />
                </Button>
                <Link to="/" hash="courses">
                  <Button
                    size="lg"
                    variant="outline"
                    data-ocid="hero.explore.button"
                  >
                    Explore Courses
                  </Button>
                </Link>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="flex justify-center"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-primary/10 rounded-3xl blur-3xl" />
                <img
                  src="/assets/generated/hero-learning.dim_600x450.png"
                  alt="Online learning"
                  className="relative rounded-2xl shadow-xl max-w-sm w-full"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="text-xl font-bold text-foreground mb-6">
          Explore Categories
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {CATEGORIES.map((cat) => (
            <motion.div
              key={cat.label}
              whileHover={{ y: -2 }}
              className={`rounded-xl p-4 flex flex-col items-center gap-2 cursor-pointer border border-border ${cat.color}`}
              data-ocid={`categories.${cat.label.toLowerCase()}.button`}
            >
              <cat.icon className="w-6 h-6" />
              <span className="text-xs font-medium">{cat.label}</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Courses */}
      <section
        id="courses"
        className="py-6 pb-16 max-w-7xl mx-auto px-4 sm:px-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground">
            {searchQuery ? `Results for "${searchQuery}"` : "Featured Courses"}
          </h2>
          {searchQuery && (
            <Link to="/" className="text-sm text-primary hover:underline">
              Clear search
            </Link>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {LOADING_KEYS.map((k) => (
              <Skeleton
                key={k}
                className="h-64 rounded-xl"
                data-ocid="courses.loading_state"
              />
            ))}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div
            className="text-center py-16 text-muted-foreground"
            data-ocid="courses.empty_state"
          >
            <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">
              {searchQuery ? "No courses match your search" : "No courses yet"}
            </p>
            <p className="text-sm mt-1">
              {searchQuery
                ? "Try a different search term"
                : "Check back soon or ask an admin to add courses"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredCourses.map((course, i) => (
              <CourseCard
                key={course.id.toString()}
                course={course}
                index={i}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
