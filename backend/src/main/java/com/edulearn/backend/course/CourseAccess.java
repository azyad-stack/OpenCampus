package com.edulearn.backend.course;

import com.edulearn.backend.account.Account;
import com.edulearn.backend.account.Account.Role;
import com.edulearn.backend.account.Accounts;
import org.springframework.stereotype.Component;

@Component
public class CourseAccess {
    private final CourseRepository courses;
    private final Accounts accounts;

    CourseAccess(CourseRepository courses, Accounts accounts) {
        this.courses = courses;
        this.accounts = accounts;
    }

    public boolean canAuthor() {
        return accounts.current().map(account -> account.role() != Role.STUDENT).orElse(false);
    }

    public boolean canRead(Long courseId) {
        return courses.findById(courseId)
                .map(course -> course.getStatus() == CourseStatus.PUBLISHED || mayEdit(course)).orElse(false);
    }

    public boolean canEdit(Long courseId) {
        return courses.findById(courseId).map(this::mayEdit).orElse(false);
    }

    private boolean mayEdit(Course course) {
        return accounts.current().map(account -> mayEdit(course, account)).orElse(false);
    }

    private boolean mayEdit(Course course, Account account) {
        return account.role() == Role.ADMIN
                || (account.role() == Role.INSTRUCTOR && account.id().equals(course.getOwnerId()));
    }
}
