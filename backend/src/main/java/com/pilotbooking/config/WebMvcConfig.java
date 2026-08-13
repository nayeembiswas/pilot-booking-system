package com.pilotbooking.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.context.request.RequestContextListener;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Autowired
    private AccessControlInterceptor accessControlInterceptor;

    /**
     * Registers request-attribute binding at the servlet-container level
     * (before any Filter runs), not just inside DispatcherServlet. This is
     * required so request-scoped beans like LoggedInUserDto can be safely
     * injected into JwtAuthFilter, which — being a Filter — executes
     * before DispatcherServlet would otherwise bind request scope itself.
     * Without this bean, accessing a request-scoped bean from a Filter
     * throws "IllegalStateException: No thread-bound request found".
     */
    @Bean
    public RequestContextListener requestContextListener() {
        return new RequestContextListener();
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(accessControlInterceptor)
                .addPathPatterns("/api/**")
                .excludePathPatterns("/api/auth/**");
    }
}
