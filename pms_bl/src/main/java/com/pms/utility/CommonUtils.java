package com.pms.utility;

import java.util.Map;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonElement;
import com.google.gson.JsonParser;

public enum CommonUtils {

	INSTANCE;

	public String prittyJson(String returnString) {
		Gson gson = new GsonBuilder().setPrettyPrinting().create();
		JsonParser jp = new JsonParser();
		JsonElement je = jp.parse(returnString);
		String prettyJsonString = gson.toJson(je);
		return prettyJsonString;
	}

	public String getCurrentDate() {
		java.util.Date dt = new java.util.Date();
		java.text.SimpleDateFormat sdf = new java.text.SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
		return sdf.format(dt);
	}

	/**
	 * Method is used to build the dynamic end point URL
	 * 
	 * @param endPointURL
	 * @param dataMap
	 * @return
	 */
	public String buildDynamicURL(String endPointURL, Map<String, String> dataMap) {

		for (Map.Entry<String, String> entry : dataMap.entrySet()) {
			endPointURL = endPointURL.replace("${" + entry.getKey() + "}", entry.getValue());
		}
		return endPointURL;
	}
}
