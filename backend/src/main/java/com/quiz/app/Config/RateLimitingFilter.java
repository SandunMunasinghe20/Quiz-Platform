package com.quiz.app.Config;

import com.quiz.app.Exception.TooManyRequestsException;
import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.BucketConfiguration;
import io.github.bucket4j.Refill;
import io.github.bucket4j.distributed.proxy.ProxyManager;
import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerExceptionResolver;

import java.io.IOException;
import java.time.Duration;

@Component
public class RateLimitingFilter implements Filter {

    private final ProxyManager<String> proxyManager;
    private final HandlerExceptionResolver resolver;

    public RateLimitingFilter(ProxyManager<String> proxyManager, @Qualifier("handlerExceptionResolver") HandlerExceptionResolver resolver) {
        this.resolver = resolver;
        this.proxyManager = proxyManager;
    }

    private BucketConfiguration createNewBucket() {
        Bandwidth limit = Bandwidth.classic(10, Refill.greedy(20, Duration.ofMinutes(1)));
        return BucketConfiguration.builder()
                .addLimit(limit)
                .build();
    }

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {

        String clientIp = request.getRemoteAddr();
        Bucket bucket = proxyManager.builder().build(clientIp, this::createNewBucket);

        if (bucket.tryConsume(1)) {
            chain.doFilter(request, response);
        } else {
            resolver.resolveException(
                    (HttpServletRequest) request,
                    (HttpServletResponse) response,
                    null,
                    new TooManyRequestsException("Too Many Requests.")
            );
        }
    }
}