package com.example.backend.models;

import jakarta.persistence.*;

@Entity
@Table(name = "scores")
public class Score {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private int score;
    private long achievedAt;

    public Score() {}

    public Score(User user, int score, long achievedAt) {
        this.user = user;
        this.score = score;
        this.achievedAt = achievedAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }
    public long getAchievedAt() { return achievedAt; }
    public void setAchievedAt(long achievedAt) { this.achievedAt = achievedAt; }
}
