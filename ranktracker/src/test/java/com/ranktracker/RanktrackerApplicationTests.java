package com.ranktracker;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc
class RanktrackerApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@MockitoBean
	private SearchApiClient searchApiClient;

	@Test
	void dashboardAndAddKeywordApiWork() throws Exception {
		when(searchApiClient.top100("spring boot rest api")).thenReturn(List.of(
				new SearchApiClient.Result(3, "https://www.baeldung.com/spring-boot", "www.baeldung.com")
		));

		mockMvc.perform(get("/api/dashboard"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.domain").value("baeldung.com"))
				.andExpect(jsonPath("$.rows").isArray())
				.andExpect(jsonPath("$.days").isArray())
				.andExpect(jsonPath("$.lines").isMap());

		mockMvc.perform(post("/api/keywords")
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"keyword\":\"spring boot rest api\"}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.rows[0].keyword").value("spring boot rest api"))
				.andExpect(jsonPath("$.rows[0].position").value(3));

		mockMvc.perform(post("/api/keywords")
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"keyword\":\"   \"}"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.error").exists());
	}

}
