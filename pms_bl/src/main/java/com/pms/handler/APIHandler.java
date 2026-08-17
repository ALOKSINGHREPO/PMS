package com.pms.handler;

import java.net.InetAddress;
import java.net.UnknownHostException;
import java.util.HashMap;
import java.util.Map;
import javax.servlet.http.HttpServletRequest;
import org.json.JSONArray;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;


@Component
public class APIHandler {

	private final static Logger LOGGER = LoggerFactory.getLogger(APICaller.class);

	Map<String, Object> variablesMap = null;

	public APICallerBean buildRequestPacket(HttpServletRequest req, String payload , String endPointURL , String methodType,Map<String, String> headerMap) {
		
		APICallerBean callerBean = null;
		try {
			callerBean = new APICallerBean();
			callerBean.setEndPointURL(endPointURL);
			callerBean.setMethodType(methodType);
			callerBean.setRequestJSON(payload);
			callerBean.setHeaderMap(headerMap);

		} catch (Exception e) {
			LOGGER.info(" | Exception Occured " + e.getMessage());
		} catch (Throwable e) {
			LOGGER.info(" | Throwable Occured " + e.getMessage());
		}
		return callerBean;
	}
}
