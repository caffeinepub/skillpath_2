import AccessControl "./authorization/access-control";
import MixinAuthorization "./authorization/MixinAuthorization";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Principal "mo:core/Principal";

actor SkillPath {
  // ── Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // ── Types
  public type Course = {
    id : Nat;
    title : Text;
    description : Text;
    thumbnailUrl : Text;
    instructor : Text;
  };

  public type Lesson = {
    id : Nat;
    courseId : Nat;
    episodeNumber : Nat;
    title : Text;
    videoUrl : Text;
  };

  public type Comment = {
    id : Nat;
    userId : Principal;
    courseId : Nat;
    text : Text;
    timestamp : Int;
  };

  public type RatingSummary = {
    average : Float;
    count : Nat;
    userRating : ?Nat;
  };

  // ── State
  var nextCourseId : Nat = 0;
  var nextLessonId : Nat = 0;
  var nextCommentId : Nat = 0;

  let courses = Map.empty<Nat, Course>();
  let lessons = Map.empty<Nat, Lesson>();
  let ratings = Map.empty<Text, Nat>();
  let comments = Map.empty<Nat, Comment>();
  let enrollments = Map.empty<Text, Bool>();

  func ratingKey(user : Principal, courseId : Nat) : Text {
    user.toText() # "_" # courseId.toText()
  };

  // ── Courses
  public shared ({ caller }) func createCourse(title : Text, description : Text, thumbnailUrl : Text, instructor : Text) : async Nat {
    if (not AccessControl.isAdmin(accessControlState, caller)) { return 0 };
    let id = nextCourseId;
    nextCourseId += 1;
    courses.add(id, { id; title; description; thumbnailUrl; instructor });
    id
  };

  public shared ({ caller }) func updateCourse(id : Nat, title : Text, description : Text, thumbnailUrl : Text, instructor : Text) : async Bool {
    if (not AccessControl.isAdmin(accessControlState, caller)) { return false };
    switch (courses.get(id)) {
      case (null) { false };
      case (?_) {
        courses.add(id, { id; title; description; thumbnailUrl; instructor });
        true
      };
    };
  };

  public query func getCourses() : async [Course] {
    courses.values().toArray()
  };

  public query func getCourse(id : Nat) : async ?Course {
    courses.get(id)
  };

  // ── Lessons
  public shared ({ caller }) func addLesson(courseId : Nat, episodeNumber : Nat, title : Text, videoUrl : Text) : async Nat {
    if (not AccessControl.isAdmin(accessControlState, caller)) { return 0 };
    let id = nextLessonId;
    nextLessonId += 1;
    lessons.add(id, { id; courseId; episodeNumber; title; videoUrl });
    id
  };

  public query func getLessons(courseId : Nat) : async [Lesson] {
    lessons.values().toArray().filter(func(l : Lesson) : Bool { l.courseId == courseId })
  };

  // ── Ratings
  public shared ({ caller }) func rateCourse(courseId : Nat, rating : Nat) : async () {
    if (caller.isAnonymous()) { return };
    let r = if (rating < 1) 1 else if (rating > 5) 5 else rating;
    ratings.add(ratingKey(caller, courseId), r);
  };

  public query ({ caller }) func getCourseRating(courseId : Nat) : async RatingSummary {
    let courseIdText = courseId.toText();
    var total : Nat = 0;
    var count : Nat = 0;
    for ((k, r) in ratings.entries()) {
      if (k.endsWith(#text ("_" # courseIdText))) {
        total += r;
        count += 1;
      };
    };
    let avg : Float = if (count == 0) 0.0 else total.toFloat() / count.toFloat();
    let userRating = if (caller.isAnonymous()) null else ratings.get(ratingKey(caller, courseId));
    { average = avg; count; userRating }
  };

  // ── Comments
  public shared ({ caller }) func addComment(courseId : Nat, text : Text) : async Nat {
    if (caller.isAnonymous()) { return 0 };
    let id = nextCommentId;
    nextCommentId += 1;
    comments.add(id, { id; userId = caller; courseId; text; timestamp = Time.now() });
    id
  };

  public query func getComments(courseId : Nat) : async [Comment] {
    comments.values().toArray().filter(func(c : Comment) : Bool { c.courseId == courseId })
  };

  // ── Enrollments
  public shared ({ caller }) func enrollCourse(courseId : Nat) : async () {
    if (caller.isAnonymous()) { return };
    enrollments.add(ratingKey(caller, courseId), true);
  };

  public query ({ caller }) func getMyEnrolledCourses() : async [Course] {
    if (caller.isAnonymous()) { return [] };
    let prefix = caller.toText() # "_";
    let myCourseIds = enrollments.entries().toArray().filterMap(
      func((k, _) : (Text, Bool)) : ?Nat {
        if (k.startsWith(#text prefix)) {
          let courseIdText = k.trimStart(#text prefix);
          Nat.fromText(courseIdText)
        } else null
      }
    );
    courses.values().toArray().filter(
      func(c : Course) : Bool {
        switch (myCourseIds.find(func(n : Nat) : Bool { n == c.id })) {
          case (?_) true;
          case (null) false;
        }
      }
    )
  };

  public query ({ caller }) func isEnrolled(courseId : Nat) : async Bool {
    if (caller.isAnonymous()) { return false };
    switch (enrollments.get(ratingKey(caller, courseId))) {
      case (?_) true;
      case (null) false;
    };
  };
};
