package com.ranktracker;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@SpringBootTest
class RanktrackerApplicationTests {

	@MockitoBean
	private SearchApiClient searchApiClient;

	@Test
	void contextLoads() {
	}

}
