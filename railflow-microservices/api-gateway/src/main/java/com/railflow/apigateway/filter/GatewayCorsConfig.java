package com.railflow.apigateway.filter;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsWebFilter;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;

@Configuration
public class GatewayCorsConfig {

    @Bean
    public CorsWebFilter corsWebFilter() { //CorsWebFilter used Spring WebFlux to handle CORS
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:4200"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        config.setAllowedHeaders(List.of("*")); //All headers allowed (Authorization, Content-type)
        config.setAllowCredentials(true); //allows to send sensitive credentials
        config.setMaxAge(3600L); //cache time of max  1 hour,so no OPTIONS needed 
        //broswer caches CORS rule for 	1 hour,so direct request is possible here

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource(); 
        /*Acts like a map  that stores CORS rule for different URL,
         * here for all the endpoint the config object is applied
        Similarly i can create another config object with different endpoint*/
        source.registerCorsConfiguration("/**", config);
        //apply cors configuration to all endpoints

        return new CorsWebFilter(source); //filter every request,apply cors rules ,blocks/allows
    }
}