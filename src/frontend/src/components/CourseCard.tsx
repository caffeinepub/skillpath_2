import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@tanstack/react-router";
import { BookOpen, Star } from "lucide-react";
import type { Course } from "../backend.d";

interface CourseCardProps {
  course: Course;
  index: number;
}

const FALLBACK_THUMBS = [
  "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=400&h=225&fit=crop",
  "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400&h=225&fit=crop",
  "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&h=225&fit=crop",
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&h=225&fit=crop",
];

export default function CourseCard({ course, index }: CourseCardProps) {
  const thumb =
    course.thumbnailUrl || FALLBACK_THUMBS[index % FALLBACK_THUMBS.length];

  return (
    <Card
      className="overflow-hidden border border-border shadow-card hover:shadow-md transition-shadow group"
      data-ocid={`courses.item.${index + 1}`}
    >
      <div className="relative aspect-video overflow-hidden bg-secondary">
        <img
          src={thumb}
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-2 right-2 bg-white/90 rounded-full px-2 py-0.5 flex items-center gap-1 text-xs font-semibold">
          <Star className="w-3 h-3 fill-star text-star" />
          <span>4.5</span>
        </div>
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-sm leading-snug line-clamp-2 mb-1 text-foreground">
          {course.title}
        </h3>
        <p className="text-xs text-muted-foreground mb-3">
          {course.instructor}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <BookOpen className="w-3 h-3" /> Lessons
            </span>
          </div>
          <Link to="/course/$id" params={{ id: course.id.toString() }}>
            <Button
              size="sm"
              variant="outline"
              className="text-primary border-primary hover:bg-primary hover:text-primary-foreground text-xs h-7"
              data-ocid={`courses.enroll.button.${index + 1}`}
            >
              Enroll
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
