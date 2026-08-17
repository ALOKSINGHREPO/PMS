package com.pms.handler;

import java.util.Map;

public class APICallerBean {
  private String requestJSON;
  
  private String endPointURL;
  
  private String methodType;
  
  private Map<String, String> headerMap;
  
  public void setRequestJSON(String requestJSON) {
    this.requestJSON = requestJSON;
  }
  
  public void setEndPointURL(String endPointURL) {
    this.endPointURL = endPointURL;
  }
  
  public void setMethodType(String methodType) {
    this.methodType = methodType;
  }
  
  public void setHeaderMap(Map<String, String> headerMap) {
    this.headerMap = headerMap;
  }
  
  public String getRequestJSON() {
    return this.requestJSON;
  }
  
  public String getEndPointURL() {
    return this.endPointURL;
  }
  
  public String getMethodType() {
    return this.methodType;
  }
  
  public Map<String, String> getHeaderMap() {
    return this.headerMap;
  }
  
  public String toString() {
    StringBuilder builder = new StringBuilder();
    builder.append("APICallerBean [");
    if (this.requestJSON != null) {
      builder.append("requestJSON=");
      builder.append(this.requestJSON);
      builder.append(", ");
    } 
    if (this.endPointURL != null) {
      builder.append("endPointURL=");
      builder.append(this.endPointURL);
      builder.append(", ");
    } 
    if (this.methodType != null) {
      builder.append("methodType=");
      builder.append(this.methodType);
      builder.append(", ");
    } 
    if (this.headerMap != null) {
      builder.append("headerMap=");
      builder.append(this.headerMap);
    } 
    builder.append("]");
    return builder.toString();
  }
}
