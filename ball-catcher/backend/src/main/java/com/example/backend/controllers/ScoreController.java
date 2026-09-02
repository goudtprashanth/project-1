package com.example.backend.controllers;

import com.example.backend.models.Score;
import com.example.backend.models.User;
import com.example.backend.payload.request.ScoreRequest;
import com.example.backend.payload.response.MessageResponse;
import com.example.backend.repository.ScoreRepository;
import com.example.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/scores")
public class ScoreController {

    @Autowired
    ScoreRepository scoreRepository;

    @Autowired
    UserRepository userRepository;

    @PostMapping("/save")
    public ResponseEntity<?> saveScore(@RequestBody ScoreRequest scoreRequest) {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User user = userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("Error: User is not found."));

        Score score = new Score(user, scoreRequest.getScore(), System.currentTimeMillis());
        scoreRepository.save(score);

        return ResponseEntity.ok(new MessageResponse("Score saved successfully!"));
    }

    @GetMapping("/top")
    public ResponseEntity<?> getTopScores() {
        List<Score> topScores = scoreRepository.findTop10ByOrderByScoreDesc();
        return ResponseEntity.ok(topScores.stream().map(s -> new ScoreDto(s.getUser().getUsername(), s.getScore(), s.getAchievedAt())).collect(Collectors.toList()));
    }

    static class ScoreDto {
        public String username;
        public int score;
        public long achievedAt;

        public ScoreDto(String username, int score, long achievedAt) {
            this.username = username;
            this.score = score;
            this.achievedAt = achievedAt;
        }
    }
}
