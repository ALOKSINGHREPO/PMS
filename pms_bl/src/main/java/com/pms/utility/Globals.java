package com.pms.utility;

import java.io.InputStream;
import java.io.Serializable;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Properties;
import java.util.concurrent.ConcurrentHashMap;

import org.json.JSONArray;
import org.json.JSONObject;


public class Globals implements Serializable {
	
	public static Map<String, JSONObject> asyncResponseMap=new ConcurrentHashMap<String, JSONObject>();
	public static Map<String, JSONArray> asyncResponseArray=new ConcurrentHashMap<String, JSONArray>();
	public static Map<String, String> errorCodeMap = new ConcurrentHashMap<String, String>();

}
