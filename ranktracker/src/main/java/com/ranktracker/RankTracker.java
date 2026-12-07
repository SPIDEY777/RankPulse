package com.ranktracker;


import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.Locale;

@Component
public class RankTracker {

    private final SearchApiClient searchApiClient;
    private final String domain;
    private static final Logger log = LoggerFactory.getLogger(RankTracker.class);

    public RankTracker(SearchApiClient searchApiClient, @Value("${tracker.domain}") String domain) {
        this.searchApiClient = searchApiClient;
        this.domain = domain.toLowerCase(Locale.ROOT);
    }

    public void check(String keyword) {
        Integer position = searchApiClient.top100(keyword).stream()
                .filter(result -> result.domain() != null && (
                        result.domain().toLowerCase(Locale.ROOT).equals(domain)
                                || result.domain().toLowerCase(Locale.ROOT).endsWith("." + domain)))
                .map(SearchApiClient.Result::position)
                .findFirst()
                .orElse(null);

        log.info("Position for keyword {} on domain {}: {}", keyword, domain,
                position == null ? "Not in top 100" : "#" + position);
    }

}