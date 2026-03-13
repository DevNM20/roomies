package com.roomies;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class RoomiesApplication {
    public static void main(String[] args) {
        SpringApplication.run(RoomiesApplication.class, args);
    }
}
