package com.deepfeed.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {

    @GetMapping("/hello")  // This will map the /hello URL to the method
    public String sayHello() {
        return "Hello from DeepFeed";
    }
}
