package com.pms.handler;

import java.util.Map;

import javax.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Service;

/**
 * @author alok kumar
 * @since 30 Aug 2k24
 * @version v1.0.0.1
 */

@Service
public interface CommonHandler {

	public String process(HttpServletRequest req, String payload , Map<String, String> paramMap);
}
