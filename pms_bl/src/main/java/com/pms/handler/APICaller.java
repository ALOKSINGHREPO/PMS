package com.pms.handler;

import java.util.Iterator;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import com.sun.jersey.api.client.Client;
import com.sun.jersey.api.client.ClientResponse;
import com.sun.jersey.api.client.WebResource;

/**
 * @author alok kumar
 * @since 30 Aug 2k24
 * @version v1.0.0.1
 */

@Service
public class APICaller {

	private final static Logger LOGGER = LoggerFactory.getLogger(APICaller.class);

	public String callThirdPartyAPI(APICallerBean callerBean) throws NumberFormatException {

		String url = null;
		String resp = "";
		ClientResponse response = null;
		Client client = null;
		WebResource webResource = null;
		long start_time = 0L;
		String output = "";
		try {
			start_time = System.nanoTime();
			client = Client.create();
			url = callerBean.getEndPointURL();
			LOGGER.info("=====================================");
			LOGGER.info("Requested URL => " + url);
			LOGGER.info("Method Type   => " + callerBean.getMethodType());
			LOGGER.info("Request Header   => " + callerBean.getHeaderMap());
			LOGGER.info("Payload \t   => " + callerBean.getRequestJSON());
			client.setReadTimeout(Integer.valueOf(Integer.parseInt("30000")));
			client.setConnectTimeout(Integer.valueOf(Integer.parseInt("30000")));
			webResource = client.resource(url.trim());
			WebResource.Builder builder = webResource.type("application/json");
			Iterator<Map.Entry<String, String>> it = callerBean.getHeaderMap().entrySet().iterator();
			while (it.hasNext()) {
				Map.Entry<String, String> pair = it.next();
				builder.header(pair.getKey(), pair.getValue());
			}
			if (callerBean.getMethodType().equalsIgnoreCase("POST")) {
				response = (ClientResponse) builder.post(ClientResponse.class, callerBean.getRequestJSON());
				resp = String.valueOf(response.getStatus());
			} else if (callerBean.getMethodType().equalsIgnoreCase("GET")) {
				response = (ClientResponse) builder.get(ClientResponse.class);
				LOGGER.info("response status   =>  " + response);
				if (response != null) {
					resp = (String) response.getEntity(String.class);
					LOGGER.info("API response back => " + resp);
					return resp;
				}
			} else if (callerBean.getMethodType().equalsIgnoreCase("PUT")) {
				response = (ClientResponse) builder.put(ClientResponse.class,
						callerBean.getRequestJSON());
				if (response != null)
					resp = String.valueOf(response.getStatus());
			} else {
				response = (ClientResponse) builder.delete(ClientResponse.class);
				if (response != null)
					resp = String.valueOf(response.getStatus());
			}
			if (response != null) {
				LOGGER.info("Response Status =>" + response.getStatus());
				if (response.getStatus() == 200 || response.getStatus() == 400 || response.getStatus() == 404
						|| response.getStatus() == 500) {
					output = (String) response.getEntity(String.class);
					LOGGER.info("Output Response => " + output);
				} else {
					output = "false";
					throw new RuntimeException("Failed : HTTP error code : " + response.getStatus());
				}
			}
		} catch (Exception e) {
			LOGGER.info(e.getMessage());
			LOGGER.info("Failed to call URL => " + url);
		} finally {
			double difference = (System.nanoTime() - start_time) / 1000000.0D;
			LOGGER.info("Time Taken    => " + difference +" ms");
			LOGGER.info("=====================================");
			if (response != null) {
				response.close();
				response = null;
			}
			if (client != null) {
				client.destroy();
				client = null;
			}
			if (webResource != null)
				webResource = null;
			url = null;
			start_time = 0L;
			difference = 0.0D;
		}
		return output = "{\r\n\t\t\t    \"requestId\": \"24102023111318\",\r\n\t\t\t    \"timestamp\": \"09/07/2024 10:59:23\",\r\n\t\t\t    \"externalServiceId\": \"99889667\",\r\n\t\t\t    \"resultCode\": \"2\",\r\n\t\t\t    \"resultParam\": {\r\n\t\t\t        \"resultCode\": \"2004\",\r\n\t\t\t        \"resultDescription\": \"ToggleScreening Success\"\r\n\t\t\t    }\r\n\t\t\t}";
	}
}
