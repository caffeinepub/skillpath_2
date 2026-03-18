import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Comment,
  Course,
  Lesson,
  RatingSummary,
  backendInterface,
} from "../backend.d";
import { useActor } from "./useActor";

function getTypedActor(actor: unknown): backendInterface | null {
  return actor as backendInterface | null;
}

export function useGetCourses() {
  const { actor, isFetching } = useActor();
  const typedActor = getTypedActor(actor);
  return useQuery({
    queryKey: ["courses"] as const,
    queryFn: (): Promise<Course[]> => {
      if (!typedActor) return Promise.resolve([]);
      return typedActor.getCourses();
    },
    enabled: !!typedActor && !isFetching,
  });
}

export function useGetCourse(id: bigint) {
  const { actor, isFetching } = useActor();
  const typedActor = getTypedActor(actor);
  return useQuery({
    queryKey: ["course", id.toString()] as const,
    queryFn: async (): Promise<Course | null> => {
      if (!typedActor) return null;
      const result = await typedActor.getCourse(id);
      if (result.length > 0 && result[0] !== undefined) return result[0];
      return null;
    },
    enabled: !!typedActor && !isFetching,
  });
}

export function useGetLessons(courseId: bigint) {
  const { actor, isFetching } = useActor();
  const typedActor = getTypedActor(actor);
  return useQuery({
    queryKey: ["lessons", courseId.toString()] as const,
    queryFn: (): Promise<Lesson[]> => {
      if (!typedActor) return Promise.resolve([]);
      return typedActor.getLessons(courseId);
    },
    enabled: !!typedActor && !isFetching,
  });
}

export function useGetCourseRating(courseId: bigint) {
  const { actor, isFetching } = useActor();
  const typedActor = getTypedActor(actor);
  return useQuery({
    queryKey: ["rating", courseId.toString()] as const,
    queryFn: (): Promise<RatingSummary> => {
      if (!typedActor)
        return Promise.resolve({
          average: 0,
          count: BigInt(0),
          userRating: [],
        });
      return typedActor.getCourseRating(courseId);
    },
    enabled: !!typedActor && !isFetching,
  });
}

export function useGetComments(courseId: bigint) {
  const { actor, isFetching } = useActor();
  const typedActor = getTypedActor(actor);
  return useQuery({
    queryKey: ["comments", courseId.toString()] as const,
    queryFn: (): Promise<Comment[]> => {
      if (!typedActor) return Promise.resolve([]);
      return typedActor.getComments(courseId);
    },
    enabled: !!typedActor && !isFetching,
  });
}

export function useGetMyEnrolledCourses() {
  const { actor, isFetching } = useActor();
  const typedActor = getTypedActor(actor);
  return useQuery({
    queryKey: ["myEnrolled"] as const,
    queryFn: (): Promise<Course[]> => {
      if (!typedActor) return Promise.resolve([]);
      return typedActor.getMyEnrolledCourses();
    },
    enabled: !!typedActor && !isFetching,
  });
}

export function useIsEnrolled(courseId: bigint) {
  const { actor, isFetching } = useActor();
  const typedActor = getTypedActor(actor);
  return useQuery({
    queryKey: ["enrolled", courseId.toString()] as const,
    queryFn: (): Promise<boolean> => {
      if (!typedActor) return Promise.resolve(false);
      return typedActor.isEnrolled(courseId);
    },
    enabled: !!typedActor && !isFetching,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  const typedActor = getTypedActor(actor);
  return useQuery({
    queryKey: ["isAdmin"] as const,
    queryFn: (): Promise<boolean> => {
      if (!typedActor) return Promise.resolve(false);
      return typedActor.isCallerAdmin();
    },
    enabled: !!typedActor && !isFetching,
  });
}

export function useEnrollCourse() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (courseId: bigint) => {
      const typedActor = getTypedActor(actor);
      if (!typedActor) throw new Error("Not connected");
      return typedActor.enrollCourse(courseId);
    },
    onSuccess: (_, courseId) => {
      queryClient.invalidateQueries({
        queryKey: ["enrolled", courseId.toString()],
      });
      queryClient.invalidateQueries({ queryKey: ["myEnrolled"] });
    },
  });
}

export function useRateCourse() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      courseId,
      rating,
    }: { courseId: bigint; rating: bigint }) => {
      const typedActor = getTypedActor(actor);
      if (!typedActor) throw new Error("Not connected");
      return typedActor.rateCourse(courseId, rating);
    },
    onSuccess: (_, { courseId }) => {
      queryClient.invalidateQueries({
        queryKey: ["rating", courseId.toString()],
      });
    },
  });
}

export function useAddComment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      courseId,
      text,
    }: { courseId: bigint; text: string }) => {
      const typedActor = getTypedActor(actor);
      if (!typedActor) throw new Error("Not connected");
      return typedActor.addComment(courseId, text);
    },
    onSuccess: (_, { courseId }) => {
      queryClient.invalidateQueries({
        queryKey: ["comments", courseId.toString()],
      });
    },
  });
}

export function useCreateCourse() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      title: string;
      description: string;
      thumbnailUrl: string;
      instructor: string;
    }) => {
      const typedActor = getTypedActor(actor);
      if (!typedActor) throw new Error("Not connected");
      return typedActor.createCourse(
        data.title,
        data.description,
        data.thumbnailUrl,
        data.instructor,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
  });
}

export function useAddLesson() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      courseId: bigint;
      episodeNumber: bigint;
      title: string;
      videoUrl: string;
    }) => {
      const typedActor = getTypedActor(actor);
      if (!typedActor) throw new Error("Not connected");
      return typedActor.addLesson(
        data.courseId,
        data.episodeNumber,
        data.title,
        data.videoUrl,
      );
    },
    onSuccess: (_, { courseId }) => {
      queryClient.invalidateQueries({
        queryKey: ["lessons", courseId.toString()],
      });
    },
  });
}
